import benchmarksData from './clinical_benchmarks.json';

export function computePseudoEDSS(drawingAccuracy, mobilityScore, pinchingScore) {
  const pca = benchmarksData.pca;
  if (!pca) return 0; // Fallback if data is missing

  const wD = pca.weights[0];
  const wM = pca.weights[1];
  const wP = pca.weights[2];

  const mD = pca.means[0];
  const mM = pca.means[1];
  const mP = pca.means[2];

  // 1. Compute PC1 for the current session scores
  const scoreD = drawingAccuracy || 0;
  const scoreM = mobilityScore || 0;
  const scoreP = pinchingScore || 0;

  const pc1 = wD * (scoreD - mD) + wM * (scoreM - mM) + wP * (scoreP - mP);

  // 2. Scale PC1 to 0-10 range using min-max scaling
  const minPC1 = pca.min_pc1;
  const maxPC1 = pca.max_pc1;

  let edss = ((pc1 - minPC1) / (maxPC1 - minPC1)) * 10;
  
  // Bound strictly between 0 and 10
  edss = Math.min(10, Math.max(0, edss));
  
  return parseFloat(edss.toFixed(1));
}

export function computeDelta(currentEDSS, previousEDSS) {
  if (previousEDSS === null || previousEDSS === undefined) return { delta: 0, status: "Stable", isBaseline: true };
  const delta = parseFloat((currentEDSS - previousEDSS).toFixed(1));
  const status = delta > 0.3 ? "Declining" : delta < -0.3 ? "Improving" : "Stable";
  return { delta, status, isBaseline: false };
}

// FS Mapping: 0 (Normal) to 6 (Severe)
export function computeFSScore(accuracy) {
  if (accuracy === null || accuracy === undefined) return 0;
  const impairment = 100 - accuracy;
  if (impairment <= 10) return 0;
  if (impairment <= 30) return 1;
  if (impairment <= 50) return 2;
  if (impairment <= 70) return 3;
  if (impairment <= 85) return 4;
  if (impairment <= 95) return 5;
  return 6;
}

export const FS_INFO = {
  FS6: { id: 'FS6', name_ar: 'التنسيق الحركي (FS6)', name_en: 'Cerebellar (FS6)', desc_ar: 'تقييم التنسيق والوظيفة المخيخية', desc_en: 'Evaluating coordination and cerebellar function' },
  FS7: { id: 'FS7', name_ar: 'الوظيفة الحركية (FS7)', name_en: 'Pyramidal (FS7)', desc_ar: 'تقييم القوة العضلية والحركة', desc_en: 'Evaluating muscle strength and movement' },
  FS5: { id: 'FS5', name_ar: 'الوظيفة الحسية (FS5)', name_en: 'Sensory (FS5)', desc_ar: 'تقييم الحواس وبراعة الأطراف', desc_en: 'Evaluating senses and limb dexterity' }
};

// Calculate 'Better than X%' based on clinical population
export function calculatePercentile(score, type) {
  const stats = benchmarksData.stats[type];
  if (!stats) return 50; 
  
  // Z-score mapped to percentile using Logistic approximation of normal CDF
  const z = (score - stats.mean) / (stats.std || 1);
  const p = 1 / (1 + Math.exp(-1.702 * z));
  return Math.max(1, Math.min(99, Math.round(p * 100)));
}
