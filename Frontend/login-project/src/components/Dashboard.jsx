import React, { useState, useRef, useEffect } from "react";
import "./Dashboard.css";
import weatherImg from "../assets/weather_illustration.png";
import sideImg from "../assets/sidebar_illustration.png";
import logo from "../assets/logo.png";
import translations from "./translations";

const Dashboard = () => {

  const [rating, setRating] = useState(0);
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState(localStorage.getItem("appLanguage") || "English");

  const t = translations[language];

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    localStorage.setItem("appLanguage", newLang);
  };

  const fileInputRef = useRef(null);

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const email = localStorage.getItem("userEmail") || "No Email";
  const userName = localStorage.getItem("userName") || "User";

  const [profilePhoto, setProfilePhoto] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append("photo", file);
    uploadData.append("email", email);

    try {
      const response = await fetch("http://127.0.0.1:5000/upload-photo", {
        method: "POST",
        body: uploadData,
      });

      const data = await response.json();

      if (data.status === "success") {
        setProfilePhoto(data.photo_url);
        alert("Photo uploaded successfully ✅");
      } else {
        alert(data.message || "Upload failed");
      }
    } catch (error) {
      alert("Backend connection error!");
    }
  };

  const [predictionResult, setPredictionResult] = useState("");
  const [topPredictions, setTopPredictions] = useState([]);

  // ------------------- YIELD ESTIMATION STATE -------------------
  const [yieldFormData, setYieldFormData] = useState({
    pesticides: "",
    fertilizer: "",
  });
  const [yieldResult, setYieldResult] = useState(null);
  const [yieldLoading, setYieldLoading] = useState(false);
  const [yieldMessage, setYieldMessage] = useState("");
  const [cropStatsHint, setCropStatsHint] = useState(null);

  const fetchCropStats = async (cropName) => {
    if (!cropName) {
      setCropStatsHint(null);
      return;
    }
    try {
      const response = await fetch(`http://127.0.0.1:5000/crop-stats?crop=${cropName.toLowerCase()}`);
      const data = await response.json();
      if (data.status === "success") {
        setCropStatsHint(data.stats);
      } else {
        setCropStatsHint(null);
      }
    } catch (error) {
      setCropStatsHint(null);
    }
  };
  // ------------------- WHAT-IF ANALYSIS STATE -------------------
  const [whatIfData, setWhatIfData] = useState({
    nitrogen: "",
    phosphorous: "",
    potassium: "",
    temperature: "",
    humidity: "",
    ph: "",
    rainfall: "",
    pesticides: "",
    fertilizer: "",
  });
  const [whatIfResult, setWhatIfResult] = useState(null);
  const [whatIfLoading, setWhatIfLoading] = useState(false);
  const [suggestResult, setSuggestResult] = useState(null);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [activePage, setActivePage] = useState("predict");

  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // ------------------- CHANGE PASSWORD STATE -------------------
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
  });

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
    fetchPhoto();
    fetchSettings();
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

  const fetchPhoto = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/get-photo?email=${email}`);
      const data = await response.json();
      if (data.status === "success") {
        setProfilePhoto(data.photo_url);
      }
    } catch (error) {
      console.log("Photo fetch skipped:", error);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/get-settings?email=${email}`);
      const data = await response.json();
      if (data.status === "success") {
        setNotifications(data.notifications_enabled);
        setRating(data.app_rating);
      }
    } catch (error) {
      console.log("Settings fetch skipped:", error);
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

        setYieldResult(null);
        setYieldMessage("");
                fetchCropStats(data.prediction);
      } else {
        alert("Prediction failed!");
      }
    } catch (error) {
      alert("Backend connection error!");
    }
  };

  const handleYieldPredict = async (e) => {
    e.preventDefault();

    if (!predictionResult) {
      alert("Please predict a crop first from 'Predict Crop' tab!");
      return;
    }

    if (!formData.rainfall || !yieldFormData.pesticides || !yieldFormData.fertilizer) {
      alert("Rainfall, Pesticides aur Fertilizer values required!");
      return;
    }

    setYieldLoading(true);
    setYieldResult(null);
    setYieldMessage("");

    try {
      const response = await fetch("http://127.0.0.1:5000/predict-yield", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          crop: predictionResult,
          rainfall: formData.rainfall,
          pesticides: yieldFormData.pesticides,
          fertilizer: yieldFormData.fertilizer,
        }),
      });

      const data = await response.json();

      if (data.status === "success") {
        setYieldResult(data.predicted_yield_hg_ha);
      } else if (data.status === "unsupported") {
        setYieldMessage(data.message);
      } else {
        alert("Yield prediction failed: " + data.message);
      }
    } catch (error) {
      alert("Backend connection error!");
    } finally {
      setYieldLoading(false);
    }
  };

  const handleWhatIfChange = (e) => {
    setWhatIfData({
      ...whatIfData,
      [e.target.name]: e.target.value,
    });
  };

  const handleWhatIfSubmit = async (e) => {
    e.preventDefault();
    setWhatIfLoading(true);
    setWhatIfResult(null);
    try {
      const response = await fetch("http://127.0.0.1:5000/what-if", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(whatIfData),
      });
      const data = await response.json();
      if (data.status === "success") {
        setWhatIfResult(data);
      } else {
        alert("What-If analysis failed: " + data.message);
      }
    } catch (error) {
      alert("Backend connection error!");
    } finally {
      setWhatIfLoading(false);
    }
  };

  const handleAutoSuggest = async () => {
    const requiredFields = ["nitrogen", "phosphorous", "potassium", "temperature", "humidity", "ph", "rainfall", "pesticides", "fertilizer"];
    const missing = requiredFields.filter((f) => !whatIfData[f]);

    if (missing.length > 0) {
      alert("Please fill all 9 fields before using Smart Suggestions.\nMissing: " + missing.join(", "));
      return;
    }

    setSuggestLoading(true);
    setSuggestResult(null);

    try {
      const response = await fetch("http://127.0.0.1:5000/auto-suggest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(whatIfData),
      });

      const data = await response.json();

      if (data.status === "success") {
        setSuggestResult(data);
      } else {
        alert("Auto-suggest failed: " + data.message);
      }
    } catch (error) {
      alert("Backend connection error!");
    } finally {
      setSuggestLoading(false);
    }
  };

  const handleChangePassword = () => {
    setShowChangePassword(true);
  };

  const submitPasswordChange = async () => {
    if (!passwordData.oldPassword || !passwordData.newPassword) {
      alert("Please fill both fields");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:5000/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          old_password: passwordData.oldPassword,
          new_password: passwordData.newPassword,
        }),
      });

      const data = await response.json();

      if (data.status === "success") {
        alert("Password changed successfully ✅");
        setShowChangePassword(false);
        setPasswordData({ oldPassword: "", newPassword: "" });
      } else {
        alert(data.message || "Failed to change password");
      }
    } catch (error) {
      alert("Backend connection error!");
    }
  };

  const handleNotificationToggle = async () => {
    const newValue = !notifications;
    setNotifications(newValue);

    try {
      await fetch("http://127.0.0.1:5000/update-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, notifications_enabled: newValue }),
      });
    } catch (error) {
      console.log("Failed to update notifications");
    }
  };

  const handleRatingChange = async (star) => {
    setRating(star);

    try {
      await fetch("http://127.0.0.1:5000/update-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, app_rating: star }),
      });
    } catch (error) {
      console.log("Failed to update rating");
    }
  };

  // ------------------- VOICE INPUT -------------------
  const [listeningField, setListeningField] = useState(null);

  const fieldKeywords = {
    nitrogen: ["nitrogen"],
    phosphorous: ["phosphorous", "phosphorus"],
    potassium: ["potassium"],
    temperature: ["temperature"],
    humidity: ["humidity"],
    ph: ["ph"],
    rainfall: ["rainfall", "rain fall"],
    pesticides: ["pesticides", "pesticide"],
    fertilizer: ["fertilizer", "fertiliser"],
  };

  const startVoiceInput = (setter, currentData) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListeningField("listening");

    recognition.start();

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript.toLowerCase();
      console.log("🎤 Heard:", spokenText);

      let matchedField = null;
      for (const field in fieldKeywords) {
        if (fieldKeywords[field].some((kw) => spokenText.includes(kw))) {
          matchedField = field;
          break;
        }
      }

      const numberMatch = spokenText.match(/[\d.]+/);
      let value = numberMatch ? numberMatch[0] : null;
      if (value) {
        value = value.replace(/\.$/, "");
      }

      if (matchedField && value) {
        setter({ ...currentData, [matchedField]: value });
        alert(`✅ Set ${matchedField} = ${value}`);
      } else {
        alert(`⚠️ Could not understand. You said: "${spokenText}"\nTry saying like "nitrogen 90"`);
      }

      setListeningField(null);
    };

    recognition.onerror = (event) => {
      console.log("Voice error:", event.error);
      alert("Voice input error: " + event.error);
      setListeningField(null);
    };

    recognition.onend = () => {
      setListeningField(null);
    };
  };

  return (
    <div className="dashboard-page">

      <aside className="sidebar">
        <div className="sidebar-header">
          <img src={logo} alt="HarvestIQ" className="sidebar-logo" />
        </div>

        <ul className="nav-menu">
          <li onClick={() => setActivePage("predict")} className="nav-link">{t.predictCrop}</li>
          <li onClick={() => setActivePage("history")} className="nav-link">{t.history}</li>
          <li onClick={() => setActivePage("yield")} className="nav-link">{t.yieldEstimation}</li>
          <li onClick={() => {
            setActivePage("whatif");
            setWhatIfData({
              nitrogen: formData.nitrogen,
              phosphorous: formData.phosphorous,
              potassium: formData.potassium,
              temperature: formData.temperature,
              humidity: formData.humidity,
              ph: formData.ph,
              rainfall: formData.rainfall,
              pesticides: yieldFormData.pesticides,
              fertilizer: yieldFormData.fertilizer,
            });
            setSuggestResult(null);
          }} className="nav-link">{t.whatIfAnalysis}</li>
          <li onClick={() => {
            setActivePage("profile");
            setShowProfile(true);
          }} className="nav-link">{t.profile}</li>

          <li onClick={() => {
            setActivePage("settings");
            setShowSettings(true);
          }} className="nav-link">{t.settings}</li>
        </ul>

        <div className="sidebar-footer">
          <div className="illustration-card">
            <img src={sideImg} alt="Farming" />
            <p>
              {t.footerText1}<br />
              {t.footerText2}
            </p>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="header">

          <h2 className="main-title">
            <span>{t.welcomeTitle}</span><br />
            <span>{t.welcomeTitle2} 🌿</span>
          </h2>

          <div className="tagline-box">
            {t.tagline1}<br />
            {t.tagline2}
          </div>

        </header>

        <div className="dashboard-main">

          {activePage === "predict" && (
            <>
              <section className="form-section">
                <h2>{t.cropPredictionTitle}</h2>

                <form onSubmit={handlePredict}>
                 
                  <div className="form-grid">

                    <input name="nitrogen" placeholder="Nitrogren(N): e.g. 90" value={formData.nitrogen} onChange={handleChange}/>
                    <input name="phosphorous" placeholder="Phosphorous(P): e.g. 42" value={formData.phosphorous} onChange={handleChange}/>
                    <input name="potassium" placeholder="Potassium(K): e.g. 43" value={formData.potassium} onChange={handleChange}/>
                    <input name="temperature" placeholder="Temperature(T): e.g. 25°C" value={formData.temperature} onChange={handleChange}/>
                    <input name="humidity" placeholder="Humidity(H): e.g. 80%" value={formData.humidity} onChange={handleChange}/>
                    <input name="ph" placeholder="PH: e.g. 6.5" value={formData.ph} onChange={handleChange}/>
                    <input name="rainfall" placeholder="Rainfall(R):e.g. 200 mm" value={formData.rainfall} onChange={handleChange}/>

                  </div>

                  <button
                    type="button"
                    onClick={() => startVoiceInput(setFormData, formData)}
                    style={{
                      marginTop: "10px",
                      padding: "10px 16px",
                      borderRadius: "20px",
                      border: "none",
                      background: listeningField ? "#e53935" : "#2563eb",
                      color: "white",
                      cursor: "pointer",
                      fontSize: "14px",
                    }}
                  >
                    {listeningField ? "🎙️ Listening..." : "🎤 Speak a value (e.g. \"nitrogen 90\")"}
                  </button>

                  <button type="submit" className="predict-btn">{t.predictBtn}</button>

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
              <h3>{t.historyTitle}</h3>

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

          {activePage === "yield" && (
            <section className="form-section">
              <h2>{t.yieldTitle}</h2>

              {!predictionResult && (
                <p style={{ color: "red" }}>
                  ⚠️ Please predict a crop first from "Predict Crop" tab.
                </p>
              )}

                            {predictionResult && (
                <p>
                  Selected Crop: <b>{predictionResult}</b> (from your last prediction)
                </p>
              )}

              {cropStatsHint && (
                <div style={{ background: "#eef7ff", padding: "10px 14px", borderRadius: "10px", marginBottom: "10px", fontSize: "13px", color: "#1565c0" }}>
                  💡 Typical for this crop — Pesticides: ~{cropStatsHint.pesticides.typical} kg/ha (range {cropStatsHint.pesticides.min}-{cropStatsHint.pesticides.max}),
                  Fertilizer: ~{cropStatsHint.fertilizer.typical} kg/ha (range {cropStatsHint.fertilizer.min}-{cropStatsHint.fertilizer.max})
                </div>
              )}

              <form onSubmit={handleYieldPredict}>
                <div className="form-grid">
                                    <input
                    name="pesticides"
                    placeholder="Pesticides per hectare (kg): e.g. 0.27"
                    value={yieldFormData.pesticides}
                    onChange={(e) =>
                      setYieldFormData({ ...yieldFormData, pesticides: e.target.value })
                    }
                  />
                  <input
                    name="fertilizer"
                    placeholder="Fertilizer per hectare (kg): e.g. 145"
                    value={yieldFormData.fertilizer}
                    onChange={(e) =>
                      setYieldFormData({ ...yieldFormData, fertilizer: e.target.value })
                    }
                  />
                </div>

                <button
                  type="button"
                  onClick={() => startVoiceInput(setYieldFormData, yieldFormData)}
                  style={{
                    marginTop: "10px",
                    padding: "10px 16px",
                    borderRadius: "20px",
                    border: "none",
                    background: listeningField ? "#e53935" : "#2563eb",
                    color: "white",
                    cursor: "pointer",
                    fontSize: "14px",
                  }}
                >
                  {listeningField ? "🎙️ Listening..." : "🎤 Speak a value (e.g. \"pesticides 121\")"}
                </button>

                <button type="submit" className="predict-btn" disabled={yieldLoading}>
                  {yieldLoading ? "Predicting..." : t.predictYieldBtn}
                </button>
              </form>

              {yieldMessage && (
                <div className="prediction-box">
                  <p style={{ color: "#b45309" }}>⚠️ {yieldMessage}</p>
                </div>
              )}

                            {yieldResult !== null && (
                <div className="prediction-box">
                  <div className="best-crop">
                    🌾 Estimated Yield: {yieldResult} tonnes per hectare
                  </div>
                  <p style={{ fontSize: "13px", color: "#666", marginTop: "8px" }}>
                    (Multiply by your total land area in hectares to get total expected yield)
                  </p>
                </div>
              )}
            </section>
          )}

          {activePage === "whatif" && (
            <section className="form-section" style={{ paddingBottom: "40px" }}>
              <h2>{t.whatIfTitle}</h2>
              <p>Change any value below and see how the crop recommendation & yield changes.</p>

              <form onSubmit={handleWhatIfSubmit}>
                <div className="form-grid">
                  <input name="nitrogen" placeholder="Nitrogen(N)" value={whatIfData.nitrogen} onChange={handleWhatIfChange} />
                  <input name="phosphorous" placeholder="Phosphorous(P)" value={whatIfData.phosphorous} onChange={handleWhatIfChange} />
                  <input name="potassium" placeholder="Potassium(K)" value={whatIfData.potassium} onChange={handleWhatIfChange} />
                  <input name="temperature" placeholder="Temperature(T)" value={whatIfData.temperature} onChange={handleWhatIfChange} />
                  <input name="humidity" placeholder="Humidity(H)" value={whatIfData.humidity} onChange={handleWhatIfChange} />
                  <input name="ph" placeholder="PH" value={whatIfData.ph} onChange={handleWhatIfChange} />
                  <input name="rainfall" placeholder="Rainfall(R)" value={whatIfData.rainfall} onChange={handleWhatIfChange} />
                                    <input name="pesticides" placeholder="Pesticides per hectare (kg)" value={whatIfData.pesticides} onChange={handleWhatIfChange} />
                  <input name="fertilizer" placeholder="Fertilizer per hectare (kg)" value={whatIfData.fertilizer} onChange={handleWhatIfChange} />
                </div>

                <button
                  type="button"
                  onClick={() => startVoiceInput(setWhatIfData, whatIfData)}
                  style={{
                    marginTop: "10px",
                    marginBottom: "10px",
                    padding: "10px 16px",
                    borderRadius: "20px",
                    border: "none",
                    background: listeningField ? "#e53935" : "#2563eb",
                    color: "white",
                    cursor: "pointer",
                    fontSize: "14px",
                  }}
                >
                  {listeningField ? "🎙️ Listening..." : "🎤 Speak a value (e.g. \"nitrogen 90\")"}
                </button>

                <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                  <button type="submit" className="predict-btn" disabled={whatIfLoading}>
                    {whatIfLoading ? "Analyzing..." : t.runWhatIf}
                  </button>

                  <button
                    type="button"
                    className="predict-btn"
                    onClick={handleAutoSuggest}
                    disabled={suggestLoading}
                    style={{ background: "#2563eb" }}
                  >
                    {suggestLoading ? "Thinking..." : t.smartSuggest}
                  </button>
                </div>
              </form>

              {whatIfResult && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: "12px",
                    marginTop: "15px",
                  }}
                >
                  <div className="prediction-box" style={{ padding: "12px", fontSize: "14px" }}>
                    <div className="best-crop" style={{ fontSize: "14px" }}>
                      🌟 New crop: {whatIfResult.crop}
                    </div>
                  </div>

                                    {whatIfResult.yield !== null ? (
                    <div className="prediction-box" style={{ padding: "12px", fontSize: "14px" }}>
                      <div className="best-crop" style={{ fontSize: "14px" }}>
                        🌾 New yield: {whatIfResult.yield} tonnes/hectare
                      </div>
                    </div>
                  ) : (
                    <div className="prediction-box" style={{ padding: "12px", fontSize: "14px" }}>
                      <div className="best-crop" style={{ fontSize: "14px", color: "#b45309" }}>
                        ⚠️ No yield data for '{whatIfResult.crop}'
                      </div>
                    </div>
                  )}

                  {predictionResult && (
                    <div className="prediction-box" style={{ padding: "12px", fontSize: "14px" }}>
                      <div className="best-crop" style={{ fontSize: "14px" }}>
                        📌 Previous crop: {predictionResult}
                      </div>
                      {yieldResult !== null && (
                        <div className="best-crop" style={{ fontSize: "14px", marginTop: "6px" }}>
                          Previous yield: {yieldResult} t/ha
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {suggestResult && (
                <div className="prediction-box" style={{ marginTop: "15px", width: "100%", boxSizing: "border-box" }}>
                  <h3 style={{ margin: "0 0 12px 0", display: "block", width: "100%" }}>🧠 Smart Suggestions</h3>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                      gap: "10px",
                      width: "100%",
                    }}
                  >
                    <div className="best-crop" style={{ fontSize: "14px" }}>
                      🎍 Current crop: {suggestResult.base_crop}
                    </div>
                    {suggestResult.base_yield !== null && (
                      <div className="best-crop" style={{ fontSize: "14px" }}>
                        🌾 Current yield: {suggestResult.base_yield} t/ha
                      </div>
                    )}
                  </div>

                  {suggestResult.suggestions.length === 0 && (
                    <div className="best-crop" style={{ fontSize: "14px", marginTop: "12px", width: "100%", boxSizing: "border-box" }}>
                      ⚙️ No improvement found by adjusting individual parameters.
                    </div>
                  )}

                                    {suggestResult.suggestions.map((s, index) => (
                    <div
                      key={index}
                      style={{
                        borderTop: "1px solid #ddd",
                        paddingTop: "12px",
                        marginTop: "12px",
                        width: "100%",
                      }}
                    >
                      <p style={{ margin: "0 0 6px 0" }}>
                        🔧 Change <b>{s.parameter}</b> from <b>{s.old_value}</b> to <b>{s.new_value}</b>
                        {" — "}New crop: <b>{s.new_crop}</b>
                        {", "}New yield: <b>{s.new_yield}</b> t/ha (
                        <span style={{ color: "green", fontWeight: "bold" }}>+{s.improvement}</span>)
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

        </div>
      </main>

            {/* PROFILE */}
      {showProfile && (
        <div className="modal-overlay">
          <div
            className="modal-box"
            style={{
              width: "90vw",
              maxWidth: "480px",
              padding: "0",
              overflow: "hidden",
              borderRadius: "20px",
            }}
          >
            {/* Header banner */}
            <div
              style={{
                background: "linear-gradient(135deg, #2e7d32, #4caf50)",
                padding: "30px 24px 50px",
                textAlign: "center",
                position: "relative",
              }}
            >
              <button
                onClick={() => setShowProfile(false)}
                style={{
                  position: "absolute",
                  top: "14px",
                  right: "14px",
                  background: "rgba(255,255,255,0.25)",
                  border: "none",
                  borderRadius: "50%",
                  width: "28px",
                  height: "28px",
                  color: "white",
                  fontSize: "16px",
                  cursor: "pointer",
                  lineHeight: "1",
                }}
              >
                ✕
              </button>
              <h3 style={{ color: "white", margin: 0, fontSize: "20px" }}>{t.profile}</h3>
            </div>

            {/* Avatar - overlapping the banner */}
            <div style={{ textAlign: "center", marginTop: "-45px" }}>
              <div
                style={{
                  display: "inline-block",
                  position: "relative",
                  cursor: "pointer",
                }}
                onClick={handleUploadClick}
              >
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt="Profile"
                    style={{
                      width: "90px",
                      height: "90px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "4px solid white",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "90px",
                      height: "90px",
                      borderRadius: "50%",
                      background: "#e8f5e9",
                      border: "4px solid white",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "36px",
                    }}
                  >
                    👤
                  </div>
                )}
                <div
                  style={{
                    position: "absolute",
                    bottom: "0",
                    right: "0",
                    background: "#2e7d32",
                    borderRadius: "50%",
                    width: "26px",
                    height: "26px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "13px",
                    border: "2px solid white",
                  }}
                >
                  📷
                </div>
              </div>
            </div>

            {/* Body */}
            <div style={{ padding: "16px 24px 24px", textAlign: "center" }}>
              <h3 style={{ margin: "4px 0 2px 0", fontSize: "18px", color: "#1b1b1b" }}>{userName}</h3>
              <p style={{ margin: "0 0 20px 0", color: "#777", fontSize: "14px" }}>{email}</p>

              <button
                onClick={handleChangePassword}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "12px",
                  border: "1px solid #ddd",
                  background: "#fff8e1",
                  color: "#b45309",
                  fontWeight: "600",
                  fontSize: "14px",
                  cursor: "pointer",
                  marginBottom: "10px",
                }}
              >
                🔒 Change Password
              </button>

              <p style={{ fontSize: "12px", color: "#999", marginTop: "12px" }}>
                Tap your photo above to upload a new one
              </p>
            </div>

            <input type="file" ref={fileInputRef} style={{ display: "none" }} onChange={handleFileChange}/>
          </div>
        </div>
      )}

            {/* SETTINGS */}
      {showSettings && (
        <div className="modal-overlay">
          <div
            className="modal-box"
                        style={{
              width: "90vw",
              maxWidth: "500px",
              padding: "0",
              overflow: "hidden",
              borderRadius: "20px",
            }}
          >
            {/* Header */}
            <div
              style={{
                background: "linear-gradient(135deg, #2e7d32, #4caf50)",
                padding: "22px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h3 style={{ color: "white", margin: 0, fontSize: "19px" }}>{t.settingsTitle}</h3>
              <button
                onClick={() => setShowSettings(false)}
                style={{
                  background: "rgba(255,255,255,0.25)",
                  border: "none",
                  borderRadius: "50%",
                  width: "28px",
                  height: "28px",
                  color: "white",
                  fontSize: "16px",
                  cursor: "pointer",
                  lineHeight: "1",
                }}
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: "20px 24px" }}>

              {/* Notifications */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "14px 0",
                  borderBottom: "1px solid #eee",
                }}
              >
                <div>
                  <div style={{ fontWeight: "600", fontSize: "15px" }}>🔔 {t.notifications}</div>
                  <div style={{ fontSize: "12px", color: "#888" }}>Get alerts about your predictions</div>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={handleNotificationToggle}
                  />
                  <span className="slider"></span>
                </label>
              </div>

              {/* Language */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "14px 0",
                  borderBottom: "1px solid #eee",
                }}
              >
                <div>
                  <div style={{ fontWeight: "600", fontSize: "15px" }}>🌐 {t.language}</div>
                  <div style={{ fontSize: "12px", color: "#888" }}>Choose your preferred language</div>
                </div>
                <select
                  value={language}
                  onChange={handleLanguageChange}
                  style={{
                    padding: "8px 12px",
                    borderRadius: "10px",
                    border: "1px solid #ccc",
                    fontSize: "14px",
                  }}
                >
                  <option value="English">English</option>
                  <option value="Marathi">मराठी</option>
                  <option value="Hindi">हिंदी</option>
                </select>
              </div>

              {/* Rate App */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "14px 0",
                  borderBottom: "1px solid #eee",
                }}
              >
                <div>
                  <div style={{ fontWeight: "600", fontSize: "15px" }}>⭐ {t.rateApp}</div>
                  <div style={{ fontSize: "12px", color: "#888" }}>Tell us how we're doing</div>
                </div>
                <div className="stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={rating >= star ? "star active" : "star"}
                      onClick={() => handleRatingChange(star)}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>

              {/* Logout */}
              <button
                onClick={() => {
                  localStorage.clear();
                  window.location.href = "/";
                }}
                style={{
                  width: "100%",
                  marginTop: "20px",
                  padding: "13px",
                  borderRadius: "12px",
                  border: "none",
                  background: "#ffebee",
                  color: "#c62828",
                  fontWeight: "700",
                  fontSize: "15px",
                  cursor: "pointer",
                }}
              >
                🚪 {t.logout}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHANGE PASSWORD */}
      {showChangePassword && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>🔒 Change Password</h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "15px" }}>
              <input
                type="password"
                placeholder="Current Password"
                value={passwordData.oldPassword}
                onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                style={{ padding: "12px", borderRadius: "10px", border: "1px solid #ddd" }}
              />
              <input
                type="password"
                placeholder="New Password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                style={{ padding: "12px", borderRadius: "10px", border: "1px solid #ddd" }}
              />
            </div>

            <button className="close-btn" onClick={submitPasswordChange} style={{ marginTop: "15px", background: "#2e7d32" }}>
              Update Password
            </button>

            <button
              className="close-btn"
              onClick={() => {
                setShowChangePassword(false);
                setPasswordData({ oldPassword: "", newPassword: "" });
              }}
              style={{ marginLeft: "10px" }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;