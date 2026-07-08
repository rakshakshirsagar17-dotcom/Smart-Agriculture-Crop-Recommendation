
import React, { useState, useRef, useEffect } from "react";
import "./Dashboard.css";
import weatherImg from "../assets/weather_illustration.png";
import sideImg from "../assets/sidebar_illustration.png";
import logo from "../assets/logo.png";

const Dashboard = () => {

  const [rating, setRating] = useState(0);
  const [language, setLanguage] = useState("English");

  const fileInputRef = useRef(null);

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      alert("Selected file: " + file.name);
    }
  };

  const handleChangePassword = () => {
    alert("Change Password feature coming soon 🔐");
  };

  const email = localStorage.getItem("userEmail") || "No Email";
  const userName = localStorage.getItem("userName") || "User";

  const [predictionResult, setPredictionResult] = useState("");
  const [topPredictions, setTopPredictions] = useState([]);

  const [activePage, setActivePage] = useState("predict");

  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [recentPredictions, setRecentPredictions] = useState([
    { crop: "Papaya", date: "15 Apr 2026, 02:10 am" },
    { crop: "Rice", date: "15 Apr 2026, 02:08 am" },
  ]);

  const [formData, setFormData] = useState({
    nitrogen: "",
    phosphorous: "",
    potassium: "",
    temperature: "",
    humidity: "",
    ph: "",
    rainfall: "",
  });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch("http://127.0.0.1:5000/history");
      const data = await response.json();

      if (Array.isArray(data)) {
        setRecentPredictions(data);
      }
    } catch (error) {
      console.log("History fetch skipped:", error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePredict = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.status === "success") {
        setPredictionResult(data.prediction);
        setTopPredictions(data.top_predictions || []);

        const now = new Date().toLocaleString();

        setRecentPredictions((prev) => [
          { crop: data.prediction, date: now },
          ...prev.slice(0, 4),
        ]);
      } else {
        alert("Prediction failed!");
      }
    } catch (error) {
      alert("Backend connection error!");
    }
  };

  return (
    <div className="dashboard-page">

      <aside className="sidebar">
        <div className="sidebar-header">
          <img src={logo} alt="HarvestIQ" className="sidebar-logo" />
        </div>

        <ul className="nav-menu">
          <li onClick={() => setActivePage("predict")} className="nav-link">Predict Crop</li>
          <li onClick={() => setActivePage("history")} className="nav-link">History</li>

          <li onClick={() => {
            setActivePage("profile");
            setShowProfile(true);
          }} className="nav-link">Profile</li>

          <li onClick={() => {
            setActivePage("settings");
            setShowSettings(true);
          }} className="nav-link">Settings</li>
        </ul>

        <div className="sidebar-footer">
          <div className="illustration-card">
            <img src={sideImg} alt="Farming" />
            <p>
              Smart decisions today,<br />
              better harvest tomorrow.
            </p>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="header">

          <h2 className="main-title">
            <span>WELCOME FOR CROP</span><br />
            <span>RECOMMENDATION 🌿</span>
          </h2>

          <div className="tagline-box">
            Smart farming starts here.<br />
            Predict better, grow better.
          </div>

        </header>

        <div className="dashboard-main">

          {activePage === "predict" && (
            <>
              <section className="form-section">
                <h2>🌱 Crop Prediction</h2>

                <form onSubmit={handlePredict}>
                 
                  <div className="form-grid">

                    <input name="nitrogen" placeholder="Nitrogren(N): e.g. 90" onChange={handleChange}/>
                    <input name="phosphorous" placeholder="Phosphorous(P): e.g. 42" onChange={handleChange}/>
                    <input name="potassium" placeholder="Potassium(K): e.g. 43" onChange={handleChange}/>
                    <input name="temperature" placeholder="Temperature(T): e.g. 25°C" onChange={handleChange}/>
                    <input name="humidity" placeholder="Humidity(H): e.g. 80%" onChange={handleChange}/>
                    <input name="ph" placeholder="PH: e.g. 6.5" onChange={handleChange}/>
                    <input name="rainfall" placeholder="Rainfall(R):e.g. 200 mm" onChange={handleChange}/>

                  </div>

  
                  <button type="submit" className="predict-btn">Predict Crop</button>

                  {predictionResult && (
                    <div className="prediction-box">
                      {topPredictions.length > 0 && (
                        <div className="top-results">

                          <div className="best-crop">
                            🌟 {topPredictions[0].crop} - {topPredictions[0].confidence}%
                          </div>

                          <div className="other-crops">
                            {topPredictions.slice(1).map((item, index) => (
                              <p key={index}>{item.crop} - {item.confidence}%</p>
                            ))}
                          </div>

                        </div>
                      )}
                    </div>
                  )}

                </form>
              </section>

              <div className="right-panel">
                <div className="how-it-works">
                  <h3 className="how-title">How It Works</h3>
                  <p className="how-sub">Three simple steps to smarter farming</p>

                  <div className="steps-container">
                    <div className="step-card">
                      <div className="icon">🧪</div>
                      <h4>Step 1: Enter Data</h4>
                      <p>Input soil nutrients and weather data.</p>
                    </div>

                    <div className="step-card">
                      <div className="icon">🤖</div>
                      <h4>Step 2: ML Model Analysis</h4>
                      <p>ML model analyzes the parameters.</p>
                    </div>

                    <div className="step-card">
                      <div className="icon">🌾</div>
                      <h4>Step 3: Get Recommendation</h4>
                      <p>Get best crop suggestion instantly.</p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activePage === "history" && (
            <section className="form-section">
              <h3>📊 Prediction History</h3>

              {recentPredictions.map((item, index) => {
                const [datePart, timePart] = item.date.split(",");

                return (
                  <div key={index} className="prediction-item">
                    <div className="col crop">🌾 {item.crop}</div>
                    <div className="col date">📅 {datePart}</div>
                    <div className="col time">⏰ {timePart}</div>
                  </div>
                );
              })}
            </section>
          )}

        </div>
      </main>

      {/* PROFILE */}
      {showProfile && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="profile-header">
              <div className="profile-icon">👤</div>
              <button className="edit-btn">✏️ Edit</button>
            </div>

            <h3>Profile</h3>
            <p>Name: {userName}</p>
            <p>Email: {email}</p>

            <div className="profile-options">
              <button onClick={handleUploadClick}>📷 Upload Photo</button>
              <button onClick={handleChangePassword}>🔒 Change Password</button>
            </div>

            <input type="file" ref={fileInputRef} style={{ display: "none" }} onChange={handleFileChange}/>

            <button className="close-btn" onClick={() => setShowProfile(false)}>Close</button>
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {showSettings && (
        <div className="modal-overlay">
          <div className="modal-box settings-box">

            <h3>⚙️ Settings</h3>

            <div className="setting-row">
              <span>🔔 Notifications</span>
              <label className="switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>

            <div className="setting-row">
  <span>🌐 Language</span>

  <select
    value={language}
    onChange={(e) => {
      setLanguage(e.target.value);
      alert("🌐 Language feature coming soon...\nWe are working on it 🚀");
    }}
  >
    <option>English</option>
    <option>Marathi</option>
    <option>Hindi</option>
  </select>
</div>

            <div className="setting-row">
              <span>⭐ Rate App</span>
              <div className="stars">
                {[1,2,3,4,5].map((star) => (
                  <span
                    key={star}
                    className={rating >= star ? "star active" : "star"}
                    onClick={() => setRating(star)}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            <div className="setting-row">
              <button className="logout-btn" onClick={() => {
                localStorage.clear();
                window.location.href = "/";
              }}>
                🚪 Logout
              </button>
            </div>

            <button className="close-btn" onClick={() => setShowSettings(false)}>Close</button>

          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;