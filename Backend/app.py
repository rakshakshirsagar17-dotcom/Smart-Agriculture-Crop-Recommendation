import mysql.connector
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pickle
import os
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
# ------------------- DB CONNECTION -------------------
try:
    db = mysql.connector.connect(
        host="localhost",
        user="root",
        password=os.getenv("DB_PASSWORD"),
        database="harvestiq"
    )
    cursor = db.cursor()
    print("✅ Database connected")
except Exception as e:
    print("❌ DB Error:", e)
    db = None
    cursor = None

# ------------------- FLASK SETUP -------------------
app = Flask(__name__, static_folder="uploads", static_url_path="/uploads")
CORS(app)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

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

# ------------------- YIELD MODEL LOAD -------------------
yield_model = None
le_crop = None
scaler = None
crop_mapping = None
crop_stats = None

if os.path.exists("yield_model.pkl"):
    try:
        with open("yield_model.pkl", "rb") as f:
            yield_model = pickle.load(f)
        with open("le_crop.pkl", "rb") as f:
            le_crop = pickle.load(f)
        with open("scaler.pkl", "rb") as f:
            scaler = pickle.load(f)
        with open("crop_mapping.pkl", "rb") as f:
            crop_mapping = pickle.load(f)
        if os.path.exists("crop_stats.pkl"):
            with open("crop_stats.pkl", "rb") as f:
                crop_stats = pickle.load(f)
        print("✅ Yield model, encoder, scaler, crop mapping, crop stats loaded")
    except Exception as e:
        print("❌ Yield Model Error:", e)
else:
    print("⚠️ yield_model.pkl not found")
# ------------------- SIGNUP API -------------------
@app.route("/signup", methods=["POST"])
def signup():
    try:
        data = request.get_json()
        name = data.get("name")
        email = data.get("email")
        password = data.get("password")

        if not name or not email or not password:
            return jsonify({"status": "error", "message": "All fields required"}), 400

        cursor.execute("SELECT id FROM users WHERE email=%s", (email,))
        if cursor.fetchone():
            return jsonify({"status": "error", "message": "Email already registered"}), 400

        hashed_pw = generate_password_hash(password)

        cursor.execute(
            "INSERT INTO users (name, email, password) VALUES (%s, %s, %s)",
            (name, email, hashed_pw)
        )
        db.commit()

        return jsonify({"status": "success", "message": "Signup successful"})

    except Exception as e:
        print("❌ Signup Error:", e)
        return jsonify({"status": "error", "message": str(e)}), 500


# ------------------- LOGIN API -------------------
@app.route("/login", methods=["POST"])
def login():
    try:
        data = request.get_json()
        email = data.get("email")
        password = data.get("password")

        cursor.execute("SELECT id, name, email, password FROM users WHERE email=%s", (email,))
        user = cursor.fetchone()

        if not user:
            return jsonify({"status": "error", "message": "User not found"}), 404

        if not check_password_hash(user[3], password):
            return jsonify({"status": "error", "message": "Invalid password"}), 401

        return jsonify({
            "status": "success",
            "user_id": user[0],
            "name": user[1],
            "email": user[2]
        })

    except Exception as e:
        print("❌ Login Error:", e)
        return jsonify({"status": "error", "message": str(e)}), 500


# ------------------- CHANGE PASSWORD API -------------------
@app.route("/change-password", methods=["POST"])
def change_password():
    try:
        data = request.get_json()
        email = data.get("email")
        old_password = data.get("old_password")
        new_password = data.get("new_password")

        cursor.execute("SELECT password FROM users WHERE email=%s", (email,))
        user = cursor.fetchone()

        if not user:
            return jsonify({"status": "error", "message": "User not found"}), 404

        if not check_password_hash(user[0], old_password):
            return jsonify({"status": "error", "message": "Old password is incorrect"}), 401

        new_hashed = generate_password_hash(new_password)
        cursor.execute("UPDATE users SET password=%s WHERE email=%s", (new_hashed, email))
        db.commit()

        return jsonify({"status": "success", "message": "Password changed successfully"})

    except Exception as e:
        print("❌ Change Password Error:", e)
        return jsonify({"status": "error", "message": str(e)}), 500


# ------------------- UPDATE PROFILE (NAME) API -------------------
@app.route("/update-profile", methods=["POST"])
def update_profile():
    try:
        data = request.get_json()
        email = data.get("email")
        new_name = data.get("name")

        cursor.execute("UPDATE users SET name=%s WHERE email=%s", (new_name, email))
        db.commit()

        return jsonify({"status": "success", "message": "Profile updated", "name": new_name})

    except Exception as e:
        print("❌ Update Profile Error:", e)
        return jsonify({"status": "error", "message": str(e)}), 500
# ------------------- UPLOAD PHOTO API -------------------
@app.route("/upload-photo", methods=["POST"])
def upload_photo():
    try:
        if "photo" not in request.files:
            return jsonify({"status": "error", "message": "No file uploaded"}), 400

        file = request.files["photo"]
        email = request.form.get("email")

        if file.filename == "":
            return jsonify({"status": "error", "message": "No file selected"}), 400

        filename = secure_filename(f"{email}_{file.filename}")
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)

        cursor.execute("UPDATE users SET photo_path=%s WHERE email=%s", (filename, email))
        db.commit()

        return jsonify({
            "status": "success",
            "message": "Photo uploaded",
            "photo_url": f"http://127.0.0.1:5000/uploads/{filename}"
        })

    except Exception as e:
        print("❌ Upload Photo Error:", e)
        return jsonify({"status": "error", "message": str(e)}), 500


# ------------------- GET USER PHOTO API -------------------
@app.route("/get-photo", methods=["GET"])
def get_photo():
    try:
        email = request.args.get("email")
        cursor.execute("SELECT photo_path FROM users WHERE email=%s", (email,))
        result = cursor.fetchone()

        if result and result[0]:
            return jsonify({
                "status": "success",
                "photo_url": f"http://127.0.0.1:5000/uploads/{result[0]}"
            })
        else:
            return jsonify({"status": "no_photo"})

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500
    # ------------------- UPDATE SETTINGS API (notifications + rating) -------------------
@app.route("/update-settings", methods=["POST"])
def update_settings():
    try:
        data = request.get_json()
        email = data.get("email")
        notifications = data.get("notifications_enabled")
        rating = data.get("app_rating")

        if notifications is not None:
            cursor.execute(
                "UPDATE users SET notifications_enabled=%s WHERE email=%s",
                (notifications, email)
            )

        if rating is not None:
            cursor.execute(
                "UPDATE users SET app_rating=%s WHERE email=%s",
                (rating, email)
            )

        db.commit()
        return jsonify({"status": "success", "message": "Settings updated"})

    except Exception as e:
        print("❌ Update Settings Error:", e)
        return jsonify({"status": "error", "message": str(e)}), 500


# ------------------- GET SETTINGS API -------------------
@app.route("/get-settings", methods=["GET"])
def get_settings():
    try:
        email = request.args.get("email")
        cursor.execute(
            "SELECT notifications_enabled, app_rating FROM users WHERE email=%s",
            (email,)
        )
        result = cursor.fetchone()

        if result:
            return jsonify({
                "status": "success",
                "notifications_enabled": bool(result[0]),
                "app_rating": result[1]
            })
        else:
            return jsonify({"status": "error", "message": "User not found"})

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500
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

# ------------------- CROP STATS API (hint values) -------------------
@app.route("/crop-stats", methods=["GET"])
def get_crop_stats():
    try:
        crop_name = request.args.get("crop", "").lower()

        if crop_stats is None:
            return jsonify({"status": "error", "message": "Stats not available"}), 500

        if crop_name in crop_stats:
            return jsonify({
                "status": "success",
                "crop": crop_name,
                "stats": crop_stats[crop_name]
            })
        else:
            return jsonify({
                "status": "unsupported",
                "message": f"No stats available for '{crop_name}'"
            })

    except Exception as e:
        print("❌ Crop Stats Error:", e)
        return jsonify({"status": "error", "message": str(e)}), 500
# ------------------- YIELD PREDICT API -------------------
@app.route("/predict-yield", methods=["POST"])
def predict_yield():
    try:
        if yield_model is None or le_crop is None or scaler is None:
            return jsonify({
                "status": "error",
                "message": "Yield model not loaded"
            }), 500

        data = request.get_json()
        print("📥 Yield Incoming:", data)

        crop_name = data.get("crop")  # e.g. "rice" (as sent from frontend, lowercase)
        rainfall = float(data.get("rainfall", 0))
        pesticides = float(data.get("pesticides", 0))
        fertilizer = float(data.get("fertilizer", 0))

        # Check if this crop is supported by yield model
        crop_name_lower = crop_name.lower()
        if crop_name_lower not in crop_mapping:
            return jsonify({
                "status": "unsupported",
                "message": f"Yield data not available for '{crop_name}' yet. Currently supported: {list(crop_mapping.keys())}"
            }), 200

        mapped_crop = crop_mapping[crop_name_lower]

        try:
            crop_encoded = le_crop.transform([mapped_crop])[0]
        except ValueError:
            return jsonify({
                "status": "error",
                "message": f"Crop '{crop_name}' mapping error"
            }), 400

        features = np.array([[crop_encoded, rainfall, pesticides, fertilizer]])
        features_scaled = scaler.transform(features)

        predicted_yield = yield_model.predict(features_scaled)[0]

        # ------------------- SAVE YIELD TO DATABASE -------------------
        if cursor:
            try:
                query = """
                INSERT INTO yield_predictions
                (crop, rainfall, pesticides, fertilizer, predicted_yield)
                VALUES (%s,%s,%s,%s,%s)
                """
                values = (
                    crop_name,
                    rainfall,
                    pesticides,
                    fertilizer,
                    round(float(predicted_yield), 2)
                )
                cursor.execute(query, values)
                db.commit()
                print("✅ Yield saved to DB")
            except Exception as db_error:
                print("⚠️ Yield DB insert error:", db_error)

        return jsonify({
            "status": "success",
            "crop": crop_name,
            "predicted_yield_hg_ha": round(float(predicted_yield), 2)
        })

    except Exception as e:
        print("❌ Yield Error:", e)
        return jsonify({
            "status": "error",
            "message": str(e)
        })


# ------------------- WHAT-IF ANALYSIS API -------------------
@app.route("/what-if", methods=["POST"])
def what_if():
    try:
        if model is None or yield_model is None:
            return jsonify({
                "status": "error",
                "message": "Models not loaded"
            }), 500

        data = request.get_json()
        print("📥 What-If Incoming:", data)

        # ---- Step 1: Crop recommendation with given values ----
        crop_features = [
            float(data.get("nitrogen", 0)),
            float(data.get("phosphorous", 0)),
            float(data.get("potassium", 0)),
            float(data.get("temperature", 0)),
            float(data.get("humidity", 0)),
            float(data.get("ph", 0)),
            float(data.get("rainfall", 0))
        ]
        crop_input = np.array([crop_features])
        predicted_crop = str(model.predict(crop_input)[0])

        # ---- Step 2: Yield estimation for that predicted crop ----
        yield_result = None
        yield_message = None

        crop_lower = predicted_crop.lower()
        if crop_lower in crop_mapping:
            mapped_crop = crop_mapping[crop_lower]
            crop_encoded = le_crop.transform([mapped_crop])[0]

            rainfall = float(data.get("rainfall", 0))
            pesticides = float(data.get("pesticides", 0))
            fertilizer = float(data.get("fertilizer", 0))

            yield_features = np.array([[crop_encoded, rainfall, pesticides, fertilizer]])
            yield_features_scaled = scaler.transform(yield_features)
            yield_result = round(float(yield_model.predict(yield_features_scaled)[0]), 2)
        else:
            yield_message = f"Yield data not available for '{predicted_crop}'"

        return jsonify({
            "status": "success",
            "crop": predicted_crop,
            "yield": yield_result,
            "yield_message": yield_message
        })

    except Exception as e:
        print("❌ What-If Error:", e)
        return jsonify({
            "status": "error",
            "message": str(e)
        })
# ------------------- AUTO-SUGGEST (ADVANCED WHAT-IF) API -------------------
@app.route("/auto-suggest", methods=["POST"])
def auto_suggest():
    try:
        if model is None or yield_model is None:
            return jsonify({"status": "error", "message": "Models not loaded"}), 500

        data = request.get_json()
        print("📥 Auto-Suggest Incoming:", data)

        base_values = {
            "nitrogen": float(data.get("nitrogen", 0)),
            "phosphorous": float(data.get("phosphorous", 0)),
            "potassium": float(data.get("potassium", 0)),
            "temperature": float(data.get("temperature", 0)),
            "humidity": float(data.get("humidity", 0)),
            "ph": float(data.get("ph", 0)),
            "rainfall": float(data.get("rainfall", 0)),
        }
        pesticides = float(data.get("pesticides", 0))
        fertilizer = float(data.get("fertilizer", 0))

        def get_crop_and_yield(values):
            crop_features = [
                values["nitrogen"], values["phosphorous"], values["potassium"],
                values["temperature"], values["humidity"], values["ph"], values["rainfall"]
            ]
            crop_input = np.array([crop_features])
            predicted_crop = str(model.predict(crop_input)[0])

            crop_lower = predicted_crop.lower()
            if crop_lower not in crop_mapping:
                return predicted_crop, None

            mapped_crop = crop_mapping[crop_lower]
            crop_encoded = le_crop.transform([mapped_crop])[0]
            yield_features = np.array([[crop_encoded, values["rainfall"], pesticides, fertilizer]])
            yield_features_scaled = scaler.transform(yield_features)
            predicted_yield = round(float(yield_model.predict(yield_features_scaled)[0]), 2)
            return predicted_crop, predicted_yield

        # ---- Baseline (current values) ----
        base_crop, base_yield = get_crop_and_yield(base_values)

        suggestions = []
        percentages = [-0.2, -0.1, 0.1, 0.2]

        for param in base_values.keys():
            best_for_this_param = None

            for pct in percentages:
                test_values = base_values.copy()
                original = base_values[param]
                if original == 0:
                    continue
                test_values[param] = round(original * (1 + pct), 2)

                new_crop, new_yield = get_crop_and_yield(test_values)

                if new_yield is None or base_yield is None:
                    continue

                improvement = new_yield - base_yield

                if best_for_this_param is None or improvement > best_for_this_param["improvement"]:
                    best_for_this_param = {
                        "parameter": param,
                        "old_value": original,
                        "new_value": test_values[param],
                        "new_crop": new_crop,
                        "new_yield": new_yield,
                        "improvement": round(improvement, 2)
                    }

            if best_for_this_param and best_for_this_param["improvement"] > 0:
                suggestions.append(best_for_this_param)

        # Sort by biggest improvement first, take top 3
        suggestions.sort(key=lambda x: x["improvement"], reverse=True)
        top_suggestions = suggestions[:3]

        return jsonify({
            "status": "success",
            "base_crop": base_crop,
            "base_yield": base_yield,
            "suggestions": top_suggestions
        })

    except Exception as e:
        print("❌ Auto-Suggest Error:", e)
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