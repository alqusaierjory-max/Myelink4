// src/hooks/usePoseEstimation.js
import { useState, useEffect, useRef } from 'react';
import { PoseLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { detectLiveSteps, detectLiveReps } from '../utils/mobilityMetrics';

export function usePoseEstimation(videoRef) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(null);
  
  const poseLandmarkerRef = useRef(null);
  const isRecordingRef = useRef(false);
  const frameBufferRef = useRef([]); // Stores coordinates over time
  const animationRef = useRef(null);
  const lastVideoTime = useRef(-1);
  const [currentMetrics, setCurrentMetrics] = useState({ steps: 0, reps: 0, personDetected: false });
  const lastUpdateRef = useRef(0);

  useEffect(() => {
    async function loadModel() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://unpkg.com/@mediapipe/tasks-vision@0.10.34/wasm"
        );
        poseLandmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numPoses: 1
        });
        setIsLoaded(true);
      } catch (err) {
        console.error("Failed to load Pose Landmarker:", err);
        setError(err);
      }
    }
    loadModel();

    return () => {
      if (poseLandmarkerRef.current) {
        poseLandmarkerRef.current.close();
      }
    };
  }, []);

  const predictFrame = () => {
    if (
      !poseLandmarkerRef.current || 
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
      const result = poseLandmarkerRef.current.detectForVideo(video, startTimeMs);

      if (result && result.landmarks && result.landmarks.length > 0) {
        // Always track landmarks for live HUD
        frameBufferRef.current.push(result.landmarks[0]);
        
        // Limit buffer size when not recording to prevent memory leak
        if (!isRecordingRef.current && frameBufferRef.current.length > 100) {
            frameBufferRef.current.shift();
        }

        // Update live metrics every 5 frames for performance
        if (frameBufferRef.current.length % 5 === 0) {
          const steps = detectLiveSteps(frameBufferRef.current);
          const reps = detectLiveReps(frameBufferRef.current);
          setCurrentMetrics(prev => ({ ...prev, steps, reps, personDetected: true }));
        }
      } else {
          if (performance.now() - lastUpdateRef.current > 1000) {
              setCurrentMetrics(prev => ({ ...prev, personDetected: false }));
              lastUpdateRef.current = performance.now();
          }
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
    frameBufferRef.current = [];
    isRecordingRef.current = true;
    setCurrentMetrics({ steps: 0, reps: 0, personDetected: true });
  };

  const stopRecording = () => {
    isRecordingRef.current = false;
    return [...frameBufferRef.current];
  };

  return {
    isLoaded,
    error,
    startCamera,
    stopCamera,
    startRecording,
    stopRecording,
    currentMetrics
  };
}
