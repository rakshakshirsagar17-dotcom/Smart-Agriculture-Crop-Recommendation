import React, { useState } from "react";
import "./LoginPage.css";
import bg from "../assets/login-bg.png";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [showError, setShowError] = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  // INPUT CHANGE
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // SUBMIT
  const handleSubmit = () => {
  
     if (isLogin) {
     if (!formData.email || !formData.password) {
    setShowError(true);
    } else {

    const savedUser = JSON.parse(localStorage.getItem("user"));

   
    if (!savedUser) {
      alert("Please signup first ❌");
      return;
    }

   
    if (
      savedUser.email !== formData.email ||
      savedUser.password !== formData.password
    ) {
      alert("Invalid email or password ❌");
      return;
    }

    setShowError(false);

    localStorage.setItem("userEmail", savedUser.email);
    localStorage.setItem("userName", savedUser.name);

    navigate("/dashboard");
  }
}
     else {
      if (
        !formData.name ||
        !formData.email ||
        !formData.password ||
        !formData.confirmPassword
      ) {
        setShowError(true);
      } else if (formData.password !== formData.confirmPassword) {
        alert("Passwords do not match ❌");
      } else {
        setShowError(false);
        const user = {
        name: formData.name,
        email: formData.email,
        password: formData.password
     };

       localStorage.setItem("user", JSON.stringify(user));
        alert("Signup Successful 🎉");
        setIsLogin(true);
      }
    }
  };

  return (
    <div
      className={`login-container ${darkMode ? "dark" : ""}`}
      style={{ backgroundImage: `url(${bg})` }}
    >

      {/* Theme Button */}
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

        {/*FORGOT PASSWORD */}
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

          /*  LOGIN / SIGNUP FORM */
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

            {/* Forgot */}
            {isLogin && (
              <p
                className="forgot"
                onClick={() => setShowForgot(true)}
              >
                Forgot Password?
              </p>
            )}

            <button className="login-btn" onClick={handleSubmit}>
              {isLogin ? "Login" : "Sign Up"}
            </button>

           
            {showError && (
              <p className="warning">
                ⚠ Please enter user id and password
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