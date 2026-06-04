import pandas as pd
import numpy as np
import json
from sklearn.decomposition import PCA

# 1. Load Dataset
df = pd.read_csv('floodlight_Normalized.csv')

# Drop login date
if 'participantCreatedOn' in df.columns:
    df = df.drop(columns=['participantCreatedOn'])

# 2. Extract min/max for scaling base features
min_haus = df['Draw A Shape-Mean Hausdorff Distance Best'].min()
max_haus = df['Draw A Shape-Mean Hausdorff Distance Best'].max()
max_pinch = df['Pinching-Successful Pinches'].max()
max_mob = df['Mobility-Life Space Daily'].max()

# 3. Map CSV to 0-100 scale (100 = Best)
df['drawing_score'] = (1 - (df['Draw A Shape-Mean Hausdorff Distance Best'] - min_haus) / (max_haus - min_haus)) * 100
df['pinching_score'] = (df['Pinching-Successful Pinches'] / max_pinch) * 100
df['mobility_score'] = (df['Mobility-Life Space Daily'] / max_mob) * 100

features = ['drawing_score', 'mobility_score', 'pinching_score']
df = df.dropna(subset=features)
X = df[features].values

# 4. Perform PCA as stated in the PDF
pca = PCA(n_components=1)
pc1 = pca.fit_transform(X)

# Enforce sign standard: We want SICK patients (low scores) to have POSITIVE PC1 length
# and HEALTHY patients (high scores) to have NEGATIVE PC1.
# This means the PCA weights for the high-is-better scores should be negative.
weights = pca.components_[0]
if np.sum(weights) > 0:
    weights = -weights
    pc1 = -pc1

df['PC1'] = pc1.flatten()

# 5. Calculate Estimated EDSS (Min-Max scale PC1 -> 0-10)
min_pc1 = df['PC1'].min()
max_pc1 = df['PC1'].max()

df['Estimated_EDSS'] = ((df['PC1'] - min_pc1) / (max_pc1 - min_pc1)) * 10
# Clamp just to be algebraically safe
df['Estimated_EDSS'] = df['Estimated_EDSS'].clip(0, 10)

# Optional: Categorize EDSS Level
def get_edss_level(edss):
    if edss <= 4.5: return "Stable"
    return "Unstable"

df['EDSS_Level'] = df['Estimated_EDSS'].apply(get_edss_level)

# 6. Evaluate benchmarks for JSON export
df['edss_bucket'] = df['Estimated_EDSS'].round().astype(int)
benchmark_data = df.groupby('edss_bucket')[features].mean().round(1).to_dict('index')

stats = {
    'drawing': {
        'mean': float(df['drawing_score'].mean()),
        'std': float(df['drawing_score'].std()),
        'median': float(df['drawing_score'].median())
    },
    'mobility': {
        'mean': float(df['mobility_score'].mean()),
        'std': float(df['mobility_score'].std()),
        'median': float(df['mobility_score'].median())
    },
    'pinching': {
        'mean': float(df['pinching_score'].mean()),
        'std': float(df['pinching_score'].std()),
        'median': float(df['pinching_score'].median())
    }
}

# The javascript formula will need the Feature means, Weights, and min/max PC1 lengths
pca_params = {
    'weights': weights.tolist(),
    'means': pca.mean_.tolist(),
    'min_pc1': float(min_pc1),
    'max_pc1': float(max_pc1)
}

filename = 'src/utils/clinical_benchmarks.json'
with open(filename, 'w') as f:
    json.dump({
        'benchmarks': benchmark_data, 
        'stats': stats, 
        'pca': pca_params
    }, f)

# Optionally save back out for reporting transparency
df.to_csv('floodlight_PCA_EDSS_Estimation.csv', index=False)
print(f"PCA EDSS calculation complete. Saved benchmarks to {filename}")
print(f"PCA Weights (D, M, P): {weights}")
