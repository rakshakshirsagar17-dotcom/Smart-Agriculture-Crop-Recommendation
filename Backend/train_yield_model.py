import pandas as pd
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.svm import SVR
from sklearn.ensemble import RandomForestRegressor
from sklearn.tree import DecisionTreeRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import pickle
import numpy as np

# STEP 1: Load new India dataset
df = pd.read_csv("crop_yield_india.csv")
print("Columns:", df.columns.tolist())
print("Total rows:", len(df))

# STEP 2: Crop name mapping (our 22 crops -> dataset's crop names)
crop_mapping = {
    "rice": "Rice",
    "maize": "Maize",
    "chickpea": "Gram",
    "pigeonpeas": "Arhar/Tur",
    "mothbeans": "Moth",
    "mungbean": "Moong(Green Gram)",
    "blackgram": "Urad",
    "lentil": "Masoor",
    "banana": "Banana",   
    "cotton": "Cotton(lint)",
    "jute": "Jute",
}

# STEP 3: Keep only rows where crop is in our mapping's dataset-side values
valid_crops = list(crop_mapping.values())
df = df[df['Crop'].isin(valid_crops)]
print("Rows after filtering to matched crops:", len(df))
print("Crops kept:", df['Crop'].unique())

# TEMP CHECK: per-crop yield stats
print("\nPer-crop yield stats:")
print(df.groupby('Crop')['Yield'].describe())

# STEP 3.5: Remove outliers using IQR method (per crop)
def remove_outliers(group):
    Q1 = group['Yield'].quantile(0.25)
    Q3 = group['Yield'].quantile(0.75)
    IQR = Q3 - Q1
    lower = Q1 - 1.5 * IQR
    upper = Q3 + 1.5 * IQR
    return group[(group['Yield'] >= lower) & (group['Yield'] <= upper)]

df = df.groupby('Crop', group_keys=False).apply(remove_outliers)
print("Rows after outlier removal:", len(df))
print(df.groupby('Crop')['Yield'].describe())

# STEP 3.6: Create per-hectare features (Pesticide/Fertilizer were state-level totals)
df = df[df['Area'] > 0]
df['Pesticide_per_ha'] = df['Pesticide'] / df['Area']
df['Fertilizer_per_ha'] = df['Fertilizer'] / df['Area']

print("\nPer-hectare stats:")
print(df[['Pesticide_per_ha', 'Fertilizer_per_ha']].describe())

# STEP 4: Encode crop name
le_crop = LabelEncoder()
df['Crop'] = le_crop.fit_transform(df['Crop'])

# STEP 5: Define X and y
X = df[['Crop', 'Annual_Rainfall', 'Pesticide_per_ha', 'Fertilizer_per_ha']]
y = df['Yield']

print("✅ Data ready. X shape:", X.shape, "y shape:", y.shape)
print(X.head())
print("\nYield stats:\n", y.describe())

# STEP 6: Feature scaling
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# STEP 7: Train-test split
X_train, X_test, y_train, y_test = train_test_split(
    X_scaled, y, test_size=0.3, random_state=42
)

# STEP 8: Train multiple models and compare
models = {
    "SVR": SVR(),
    "RandomForest": RandomForestRegressor(n_estimators=100, random_state=42),
    "DecisionTree": DecisionTreeRegressor(random_state=42)
}

results = {}
for name, m in models.items():
    m.fit(X_train, y_train)
    preds = m.predict(X_test)
    mae = mean_absolute_error(y_test, preds)
    mse = mean_squared_error(y_test, preds)
    rmse = np.sqrt(mse)
    r2 = r2_score(y_test, preds)
    results[name] = {"model": m, "MAE": mae, "MSE": mse, "RMSE": rmse, "R2": r2}
    print(f"{name} -> MAE:{mae:.4f} MSE:{mse:.4f} RMSE:{rmse:.4f} R2:{r2:.4f}")

# STEP 9: Pick best model
best_name = max(results, key=lambda k: results[k]["R2"])
best_model = results[best_name]["model"]
print(f"\n✅ Best model selected: {best_name} (R2 = {results[best_name]['R2']:.4f})")

# STEP 10: Save model, encoder, scaler, and crop mapping
with open("yield_model.pkl", "wb") as f:
    pickle.dump(best_model, f)

with open("le_crop.pkl", "wb") as f:
    pickle.dump(le_crop, f)

with open("scaler.pkl", "wb") as f:
    pickle.dump(scaler, f)

with open("crop_mapping.pkl", "wb") as f:
    pickle.dump(crop_mapping, f)

print("✅ All files saved successfully!")