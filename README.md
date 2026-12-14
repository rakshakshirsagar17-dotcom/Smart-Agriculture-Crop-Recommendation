# 🌱 Smart Agriculture – Crop Recommendation and Yield Estimation System

## Project Overview

Smart Agriculture is a Machine Learning-based web application designed to help farmers make better agricultural decisions.

The system recommends suitable crops based on soil nutrients and environmental conditions. It also estimates crop yield using machine learning techniques.

The main objective is to support smart farming and improve agricultural productivity through technology.

## Features

- **Crop Recommendation:** Suggests suitable crops based on soil and weather conditions.
- **Yield Prediction:** Estimates agricultural crop yield using machine learning.
- **User Authentication:** Provides user registration and login functionality.
- **User-Friendly Interface:** Simple and interactive web interface.
- **Database Integration:** Stores application data using MySQL.

## 📸 Project Screenshots

### 1. Login / Signup Page
![Login and Signup](screenshots/login-signup.png)

### 2. Dashboard
![Dashboard](screenshots/dashboard.png)

### 3. Crop Recommendation
![Crop Recommendation](screenshots/crop-recommendation.png)

### 4. History
![History](screenshots/history.png)

### 5. Yield Prediction
![Yield Prediction](screenshots/yield-prediction.png)

### 6. What-If Analysis
![What-If Analysis](screenshots/what-if-analysis.png)

### 7. Profile
![Profile](screenshots/profile.png)

### 8. Settings
![Settings](screenshots/settings.png)

## Technologies Used

### Frontend
- React.js
- HTML
- CSS
- JavaScript

### Backend
- Python
- Flask
- Flask-CORS

### Machine Learning
- Scikit-learn
- NumPy
- Pandas
- Machine Learning Models

### Database
- MySQL

## Project Structure

```text
SmartAgriculture/
│
├── Backend/
│   ├── app.py
│   ├── Machine Learning Models
│   └── Dataset Files
│
├── Frontend/
│   └── login-project/
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/rakshakshirsagar17-dotcom/Smart-Agriculture-Crop-Recommendation.git
```

### 2. Backend Setup

Open the Backend folder:

```bash
cd Smart-Agriculture-Crop-Recommendation/Backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Install the required Python packages:

```bash
pip install flask flask-cors numpy pandas scikit-learn mysql-connector-python
```

Configure your MySQL database and set the `DB_PASSWORD` environment variable with your MySQL password.

Run the backend:

```bash
python app.py
```

Backend runs at:

`http://127.0.0.1:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend/login-project
```

Install dependencies:

```bash
npm install
```

Start the React application:

```bash
npm start
```

Frontend runs at:

`http://localhost:3000`

## Project Objective

The objective of this project is to use Machine Learning and web technologies to support farmers in selecting suitable crops and estimating crop production.

## Developed By

**Raksha Ganesh Kshirsagar**

MCA Student

GitHub: https://github.com/rakshakshirsagar17-dotcom

---

 If you find this project useful, feel free to explore the repository!