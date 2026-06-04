// src/hooks/useHandEstimation.js
import { useState, useEffect, useRef } from 'react';
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export function useHandEstimation(videoRef) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(null);
  
  const landmarkerRef = useRef(null);
  const isRecordingRef = useRef(false);
  const pinchDataRef = useRef({ count: 0, lastPinchState: false, timestamps: [], maxDist: 0, minDist: 1 });
  const animationRef = useRef(null);
  const lastVideoTime = useRef(-1);

  // Load Model
  useEffect(() => {
    async function loadModel() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://unpkg.com/@mediapipe/tasks-vision@0.10.34/wasm"
        );
        landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        setIsLoaded(true);
      } catch (err) {
        console.error("Failed to load Hand Landmarker:", err);
        setError(err);
      }
    }
    loadModel();

    return () => {
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
      }
    };
  }, []);

  const calculateDistance = (p1, p2) => {
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2) + Math.pow(p1.z - p2.z, 2));
  };

  const predictFrame = () => {
    if (
      !landmarkerRef.current || 
      !videoRef.current || 
      videoRef.current.readyState !== 4
    ) {
      animationRef.current = requestAnimationFrame(predictFrame);
      return;
    }

    const video = videoRef.current;
    if (video.currentTime !== lastVideoTime.current) {
      lastVideoTime.current = video.currentTime;
      const startTimeMs = performance.now();
      const result = landmarkerRef.current.detectForVideo(video, startTimeMs);

      if (result && result.landmarks && result.landmarks.length > 0) {
        // Always track pinch state for live HUD
        const thumbTip = result.landmarks[0][4];
        const indexTip = result.landmarks[0][8];
        const distance = calculateDistance(thumbTip, indexTip);
        
        const isPinching = distance < 0.04;
        const data = pinchDataRef.current;
        
        data.maxDist = Math.max(data.maxDist, distance);
        data.minDist = Math.min(data.minDist, distance);
        
        if (isPinching && !data.lastPinchState) {
          data.count += 1;
          data.timestamps.push(Date.now());
          
          // Limit timestamps buffer if not recording to prevent leaks
          if (!isRecordingRef.current && data.timestamps.length > 50) {
              data.timestamps.shift();
          }
        }
        data.lastPinchState = isPinching;
      }
    }

    animationRef.current = requestAnimationFrame(predictFrame);
  };

  const startCamera = async () => {
    if (!videoRef.current) return false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: 640, height: 480 } 
      });
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        videoRef.current.play();
        predictFrame();
      };
      return true;
    } catch (err) {
      console.error("Camera error:", err);
      setError(err);
      return false;
    }
  };

  const stopCamera = () => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const startRecording = () => {
    pinchDataRef.current = { count: 0, lastPinchState: false, timestamps: [], maxDist: 0, minDist: 1 };
    isRecordingRef.current = true;
  };

  const stopRecording = () => {
    isRecordingRef.current = false;
    const data = pinchDataRef.current;
    
    // Calculate Rhythm (time variance between pinches)
    let rhythm = 85; 
    let precision = 90;
    if (data.count > 2) {
       let intervals = [];
       for(let i=1; i<data.timestamps.length; i++) {
          intervals.push(data.timestamps[i] - data.timestamps[i-1]);
       }
       const avgInterval = intervals.reduce((a,b)=>a+b,0)/intervals.length;
       const variance = intervals.reduce((a,b)=>a+Math.pow(b-avgInterval, 2),0)/intervals.length;
       const stdDev = Math.sqrt(variance);
       
       // High variance = low rhythm
       rhythm = Math.max(0, 100 - (stdDev / 10));
       precision = Math.max(0, 100 - (stdDev / 15));
    } else if (data.count === 0) {
       rhythm = 0; precision = 0;
    }
    
    // Calculate Strength (compression amplitude)
    const compression = data.maxDist - data.minDist;
    // Assume 0.15 is a very strong full hand compression (open hand to closed ball)
    const strength = Math.min(100, (compression / 0.15) * 100);
    
    return {
      count: data.count,
      rhythm: Math.min(100, rhythm),
      precision: Math.min(100, precision),
      strength: Math.max(0, strength)
    };
  };

  const getCurrentStats = () => {
    return {
      count: pinchDataRef.current.count
    };
  };

  return {
    isLoaded,
    error,
    startCamera,
    stopCamera,
    startRecording,
    stopRecording,
    getCurrentStats
  };
}
