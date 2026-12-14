import pandas as pd
import pickle

df = pd.read_csv("crop_yield_india.csv")

crop_mapping = pickle.load(open("crop_mapping.pkl", "rb"))
valid_crops = list(crop_mapping.values())

df = df[df['Crop'].isin(valid_crops)]
df = df[df['Area'] > 0]
df['Pesticide_per_ha'] = df['Pesticide'] / df['Area']
df['Fertilizer_per_ha'] = df['Fertilizer'] / df['Area']

stats = {}
for our_crop, dataset_crop in crop_mapping.items():
    subset = df[df['Crop'] == dataset_crop]
    if len(subset) == 0:
        continue
    stats[our_crop] = {
        "pesticides": {
            "min": round(float(subset['Pesticide_per_ha'].min()), 3),
            "max": round(float(subset['Pesticide_per_ha'].max()), 3),
            "typical": round(float(subset['Pesticide_per_ha'].median()), 3),
        },
        "fertilizer": {
            "min": round(float(subset['Fertilizer_per_ha'].min()), 2),
            "max": round(float(subset['Fertilizer_per_ha'].max()), 2),
            "typical": round(float(subset['Fertilizer_per_ha'].median()), 2),
        },
    }

with open("crop_stats.pkl", "wb") as f:
    pickle.dump(stats, f)

print("✅ crop_stats.pkl saved (per-hectare)")
for crop, s in stats.items():
    print(crop, "->", s)