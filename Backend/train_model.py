import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import pickle

df = pd.read_csv("Crop_recommendation.csv")

print(df.head())  # check dataset

X = df.drop("label", axis=1)
y = df["label"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

model = RandomForestClassifier(n_estimators=100)
model.fit(X_train, y_train)

#  Save model
with open("model.pkl", "wb") as f:
    pickle.dump(model, f)

print("✅ Model created successfully!")