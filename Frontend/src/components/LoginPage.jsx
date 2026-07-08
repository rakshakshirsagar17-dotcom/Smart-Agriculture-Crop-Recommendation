import bg from "../assets/login-bg.png";
import bg from "./login-bg.png";
import React, { useState } from 'react';
import { 
  Leaf, Mail, Lock, User, ArrowLeft, Moon, Sun,
  CheckCircle, Eye, EyeOff, Globe, MessageCircle, Layout
} from 'lucide-react';
import './LoginPage.css';

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    confirmPassword: ''
  });

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(formData);
  };

  return (
    <div className={`login-container ${darkMode ? 'dark' : ''}`}>
      <form onSubmit={handleSubmit}>
        <h2>{isLogin ? "Login" : "Register"}</h2>

        {!isLogin && (
          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            onChange={handleInputChange}
          />
        )}

        <input
          type="email"
          name="email"
          placeholder="Email"
          onChange={handleInputChange}
        />

        <input
          type={showPassword ? "text" : "password"}
          name="password"
          placeholder="Password"
          onChange={handleInputChange}
        />

        {!isLogin && (
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            onChange={handleInputChange}
          />
        )}

        <button type="submit">
          {isLogin ? "Login" : "Register"}
        </button>

        <p onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? "Create account" : "Already have account?"}
        </p>
      </form>
    </div>
  );
};

export default LoginPage;