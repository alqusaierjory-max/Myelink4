// src/utils/mobilityMetrics.js

// Function to calculate distance between two 2D points
const dist = (p1, p2) => Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));

// Calculate variance of an array of numbers
const variance = (arr) => {
  if (arr.length === 0) return 0;
  const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
  return arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / arr.length;
};

// Extract center of hips given landmarks
function getHipCenter(landmarks) {
  if (!landmarks || !landmarks[23] || !landmarks[24]) return null;
  return {
    x: (landmarks[23].x + landmarks[24].x) / 2,
    y: (landmarks[23].y + landmarks[24].y) / 2
  };
}

// Extract shoulder center
function getShoulderCenter(landmarks) {
  if (!landmarks || !landmarks[11] || !landmarks[12]) return null;
  return {
    x: (landmarks[11].x + landmarks[12].x) / 2,
    y: (landmarks[11].y + landmarks[12].y) / 2
  };
}

// ---------------------------------------------------------
// Movement 1: Walk Forward Test Data Processor
// ---------------------------------------------------------
export function processWalkForwardTest(frames, fps = 30) {
  if (!frames || frames.length < 5) return { score: 0, speed: 0, accuracy: 0, stability: 0 };

  const timeS = frames.length / fps;
  let totalDistancePx = 0;
  let hipYPositions = [];
  let ankleDistances = [];
  
  // Track center of mass (hips) across frames
  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    const hipCenter = getHipCenter(frame);
    if (!hipCenter) continue;
    
    hipYPositions.push(hipCenter.y);

    if (i > 0) {
      const prevCenter = getHipCenter(frames[i - 1]);
      if (prevCenter) {
        totalDistancePx += dist(prevCenter, hipCenter);
      }
    }

    // Distance between ankles to detect steps
    if (frame[27] && frame[28]) {
      ankleDistances.push(Math.abs(frame[27].x - frame[28].x));
    }
  }

  // 1. Estimate Distance / Speed 
  // Normalize based on average torso height to make distance scale invariant
  let torsoHeights = [];
  frames.forEach(f => {
    const shoulder = getShoulderCenter(f);
    const hip = getHipCenter(f);
    if (shoulder && hip) {
      torsoHeights.push(dist(shoulder, hip));
    }
  });
  
  const avgTorsoHeight = torsoHeights.reduce((a, b) => a + b, 0) / (torsoHeights.length || 1);
  const normalizedDistance = totalDistancePx / (avgTorsoHeight || 1); // "Meters" equivalent
  
  // Speed = Distance / Time
  const speed = normalizedDistance / timeS;
  
  // 2. Step Count (Count peaks in ankle distance)
  let stepsCounted = 0;
  let isPeaking = false;
  let stepLengths = [];
  let peakDistance = 0;
  
  for(let i = 1; i < ankleDistances.length; i++) {
    const diff = ankleDistances[i] - ankleDistances[i-1];
    if (diff > 0.01) { // Ankle moving apart
      isPeaking = true;
      peakDistance = Math.max(peakDistance, ankleDistances[i]);
    } else if (diff < -0.01 && isPeaking) {
      stepsCounted++;
      stepLengths.push(peakDistance);
      isPeaking = false;
      peakDistance = 0;
    }
  }
  const stepLengthVariance = variance(stepLengths);
  
  const expectedSteps = 10; // Allow for more realistic tracking
  const accuracy = Math.min(1, stepsCounted > 0 ? (stepsCounted / expectedSteps) : 0);
  
  // 3. Stability (variance of body center - Y axis for walk)
  const maxVariance = 0.05; // Base max tolerance
  const stabVar = variance(hipYPositions);
  const stability = Math.max(0, 1 - (stabVar / maxVariance));

  // Weights
  const w1 = 0.4, w2 = 0.3, w3 = 0.3;
  
  // Normalize speed to a 0-1 range (assume 3.0 normalized dist per second is "max speed")
  const speedScore = Math.min(1, speed / 3.0);

  const walkingScore = (w1 * speedScore) + (w2 * accuracy) + (w3 * stability);

  return {
    score: walkingScore * 100,
    speed: speedScore * 100,
    accuracy: accuracy * 100,
    stability: stability * 100,
    metrics: { time: timeS, rawSpeed: speed, steps: stepsCounted, stepLengthVariance }
  };
}


// ---------------------------------------------------------
// Movement 2: Sit-to-Stand Test Data Processor
// ---------------------------------------------------------
export function processSitToStandTest(frames, fps = 30) {
  if (!frames || frames.length < 5) return { score: 0, timeScore: 0, smoothness: 0, stability: 0 };

  const timeS = frames.length / fps;
  let shoulderYPositions = [];
  let hipXPositions = [];

  for (let i = 0; i < frames.length; i++) {
    const shoulder = getShoulderCenter(frames[i]);
    const hip = getHipCenter(frames[i]);
    
    if (shoulder) shoulderYPositions.push(shoulder.y);
    if (hip) hipXPositions.push(hip.x);
  }

  // 1. Completion Time Score
  // Faster is better for sit-to-stand. Assuming 2-3 seconds is optimal.
  // 1 / time. If time is 2s, score is 0.5. Let's normalize so 2s = 100%. max acceptable = 10s.
  const timeScore = Math.min(1, (1 / Math.max(timeS, 1)) * 2);

  // 2. Smoothness (Jerk)
  // Calculate velocities
  let velocities = [];
  for (let i = 1; i < shoulderYPositions.length; i++) {
      velocities.push(Math.abs(shoulderYPositions[i] - shoulderYPositions[i-1]));
  }
  // Calculate accelerations
  let accelerations = [];
  for (let i = 1; i < velocities.length; i++) {
      accelerations.push(velocities[i] - velocities[i-1]);
  }
  // Calculate Jerks
  let jerks = [];
  for (let i = 1; i < accelerations.length; i++) {
      jerks.push(Math.abs(accelerations[i] - accelerations[i-1]));
  }
  
  const averageJerk = jerks.reduce((a, b) => a + b, 0) / (jerks.length || 1);
  const maxJerk = 0.02; // threshold for maximum unsmooth movement
  const smoothness = Math.max(0, 1 - (averageJerk / maxJerk));

  // 3. Postural Stability (Body Sway = X variance)
  const maxSway = 0.05; 
  const swayVar = variance(hipXPositions);
  const stability = Math.max(0, 1 - (swayVar / maxSway));

  // Weights
  const w1 = 0.4, w2 = 0.3, w3 = 0.3;
  const sitStandScore = (w1 * timeScore) + (w2 * smoothness) + (w3 * stability);

  return {
    score: sitStandScore * 100,
    timeScore: timeScore * 100,
    smoothness: smoothness * 100,
    stability: stability * 100,
    metrics: { time: timeS, averageJerk }
  };
}

// ---------------------------------------------------------
// Live Frame-by-Frame Detectors
// ---------------------------------------------------------

export function detectLiveSteps(frames) {
  if (frames.length < 5) return 0;
  let stepsCounted = 0;
  let isPeaking = false;
  
  const ankleDistances = frames.map(f => {
    if (f[27] && f[28]) return Math.abs(f[27].x - f[28].x);
    return 0;
  }).filter(d => d > 0);

  for(let i = 1; i < ankleDistances.length; i++) {
    const diff = ankleDistances[i] - ankleDistances[i-1];
    if (diff > 0.01) { 
      isPeaking = true;
    } else if (diff < -0.01 && isPeaking) {
      stepsCounted++;
      isPeaking = false;
    }
  }
  return stepsCounted;
}

export function detectLiveReps(frames) {
  if (frames.length < 10) return 0;
  
  // Look for a significant dip in shoulder Y position followed by a return
  const shoulderY = frames.map(f => {
    const s = getShoulderCenter(f);
    return s ? s.y : null;
  }).filter(y => y !== null);

  if (shoulderY.length < 10) return 0;

  const initialY = shoulderY[0];
  let dipped = false;
  let reps = 0;

  for (let i = 1; i < shoulderY.length; i++) {
    const currentY = shoulderY[i];
    // In MediaPipe Y=0 is TOP. Standing UP = Y decreases.
    if (currentY < initialY - 0.1) {
      dipped = true; // "Dipped" towards top of screen (standing)
    }
    if (dipped && currentY > initialY - 0.05) {
      reps++;
      dipped = false; // Returned to seated height
    }
  }
  return reps;
}
