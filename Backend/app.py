import mysql.connector
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pickle
import os

# ------------------- DB CONNECTION -------------------
try:
    db = mysql.connector.connect(
        host="localhost",
        user="root",
        password="Root@123",
        database="harvestiq"
    )
    cursor = db.cursor()
    print("✅ Database connected")
except Exception as e:
    print("❌ DB Error:", e)
    db = None
    cursor = None

# ------------------- FLASK SETUP -------------------
app = Flask(__name__)
CORS(app)

# ------------------- MODEL LOAD -------------------
model = None
if os.path.exists("model.pkl"):
    try:
        with open("model.pkl", "rb") as f:
            model = pickle.load(f)
        print("✅ Model loaded")
    except Exception as e:
        print("❌ Model Error:", e)
else:
    print("⚠️ model.pkl not found")

# ------------------- PREDICT API -------------------
@app.route("/predict", methods=["POST"])
def predict():
    try:
        if model is None:
            return jsonify({
                "status": "error",
                "message": "Model not loaded"
            }), 500

        data = request.get_json()
        print("📥 Incoming:", data)

        # INPUT FEATURES
        features = [
            float(data.get("nitrogen", 0)),
            float(data.get("phosphorous", 0)),
            float(data.get("potassium", 0)),
            float(data.get("temperature", 0)),
            float(data.get("humidity", 0)),
            float(data.get("ph", 0)),
            float(data.get("rainfall", 0))
        ]

        input_data = np.array([features])

        # ------------------- MAIN PREDICTION -------------------
        prediction = model.predict(input_data)[0]

        # ------------------- MULTIPLE CROP LOGIC -------------------
        probabilities = model.predict_proba(input_data)[0]
        classes = model.classes_

        # Top 3 crops
        top_indices = probabilities.argsort()[::-1][:3]

        top_predictions = []
        for i in top_indices:
            top_predictions.append({
                "crop": classes[i],
                "confidence": round(float(probabilities[i] * 100), 2)
            })

        # ------------------- SAVE TO DATABASE -------------------
        if cursor:
            try:
                query = """
                INSERT INTO predictions 
                (nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall, crop)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                """

                values = (
                    features[0],
                    features[1],
                    features[2],
                    features[3],
                    features[4],
                    features[5],
                    features[6],
                    str(prediction)
                )

                cursor.execute(query, values)
                db.commit()
                print("✅ Saved to DB")

            except Exception as db_error:
                print("⚠️ DB insert error:", db_error)

        # ------------------- FINAL RESPONSE -------------------
        return jsonify({
            "status": "success",
            "prediction": str(prediction),
            "top_predictions": top_predictions
        })

    except Exception as e:
        print("❌ Error:", e)
        return jsonify({
            "status": "error",
            "message": str(e)
        })


# ------------------- HISTORY API -------------------
@app.route("/history", methods=["GET"])
def history():
    try:
        cursor.execute("SELECT crop, created_at FROM predictions ORDER BY id DESC LIMIT 5")
        rows = cursor.fetchall()

        result = []
        for row in rows:
            result.append({
                "crop": row[0],
                "date": str(row[1])
            })

        return jsonify(result)

    except Exception as e:
        print("❌ History Error:", e)
        return jsonify({
            "status": "error",
            "message": str(e)
        })


# ------------------- HEALTH CHECK -------------------
@app.route("/health")
def health():
    return jsonify({
        "status": "online"
    })


# ------------------- RUN SERVER -------------------
if __name__ == "__main__":
    app.run(debug=True, port=5000)