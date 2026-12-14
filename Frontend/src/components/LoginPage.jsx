import React, { useState } from "react";
import "./LoginPage.css";
import bg from "../assets/login-bg.png";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [showError, setShowError] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    if (isLogin) {
      // ------------------- LOGIN -------------------
      if (!formData.email || !formData.password) {
        setShowError(true);
        return;
      }

      setShowError(false);
      setLoading(true);

      try {
        const response = await fetch("http://127.0.0.1:5000/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        });

        const data = await response.json();

        if (data.status === "success") {
          localStorage.setItem("userEmail", data.email);
          localStorage.setItem("userName", data.name);
          localStorage.setItem("userId", data.user_id);
          navigate("/dashboard");
        } else {
          alert(data.message || "Login failed ❌");
        }
      } catch (error) {
        alert("Backend connection error!");
      } finally {
        setLoading(false);
      }

    } else {
      // ------------------- SIGNUP -------------------
      if (
        !formData.name ||
        !formData.email ||
        !formData.password ||
        !formData.confirmPassword
      ) {
        setShowError(true);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        alert("Passwords do not match ❌");
        return;
      }

      setShowError(false);
      setLoading(true);

      try {
        const response = await fetch("http://127.0.0.1:5000/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            password: formData.password,
          }),
        });

        const data = await response.json();

        if (data.status === "success") {
          alert("Signup Successful 🎉 Please login now.");
          setIsLogin(true);
        } else {
          alert(data.message || "Signup failed ❌");
        }
      } catch (error) {
        alert("Backend connection error!");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div
      className={`login-container ${darkMode ? "dark" : ""}`}
      style={{ backgroundImage: `url(${bg})` }}
    >

      <button
        className="theme-btn"
        onClick={() => setDarkMode(!darkMode)}
      >
        {darkMode ? "☀️" : "🌙"}
      </button>

      <div className="card">

       <h2 className="logo">🌱 HarvestIQ</h2>

        <div className="toggle">
          <button
            className={isLogin ? "active" : ""}
            onClick={() => setIsLogin(true)}
          >
            Login
          </button>

          <button
            className={!isLogin ? "active" : ""}
            onClick={() => setIsLogin(false)}
          >
            Sign Up
          </button>
        </div>

        {showForgot ? (
          <div className="form">
            <input
              type="email"
              placeholder="Enter your email"
              name="email"
              onChange={handleChange}
            />

            <button
              className="login-btn"
              onClick={() => alert("Reset link sent 📩")}
            >
              Send Reset Link
            </button>

            <p
              className="forgot"
              onClick={() => setShowForgot(false)}
            >
              ← Back to Login
            </p>
          </div>
        ) : (

          <div className="form">

            {!isLogin && (
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                onChange={handleChange}
              />
            )}

            <input
              type="email"
              name="email"
              placeholder="Email"
              onChange={handleChange}
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              onChange={handleChange}
            />

            {!isLogin && (
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                onChange={handleChange}
              />
            )}

            {isLogin && (
              <p
                className="forgot"
                onClick={() => setShowForgot(true)}
              >
                Forgot Password?
              </p>
            )}

            <button className="login-btn" onClick={handleSubmit} disabled={loading}>
              {loading ? "Please wait..." : (isLogin ? "Login" : "Sign Up")}
            </button>

            {showError && (
              <p className="warning">
                ⚠ Please fill all required fields
              </p>
            )}

            <div className="icons">
              <span onClick={() => alert("Language Settings 🌐")}>🌐</span>
              <span onClick={() => alert("Chat Support 💬")}>💬</span>
              <span onClick={() => alert("Documents 📄")}>📄</span>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;