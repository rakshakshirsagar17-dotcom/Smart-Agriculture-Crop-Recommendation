import pandas as pd

df = pd.read_csv("crop_yield_india.csv")
print("Columns:", df.columns.tolist())
print("\nUnique crops in dataset:")
print(sorted(df['Crop'].unique()))