# CivicLens AI – Intelligent Civic Issue Reporting & Management System

CivicLens AI is an AI-powered civic issue reporting and management platform designed to help citizens report public infrastructure problems and enable authorities to manage them efficiently.

The platform combines Artificial Intelligence, Machine Learning, image classification, GPS location integration, and interactive maps to make civic issue reporting smarter and more accessible.

## 🚀 Key Features

- **Civic Issue Reporting:** Submit civic complaints with a title and description.
- **AI-Based Text Classification:** Automatically identify civic issue categories using Machine Learning.
- **AI Image Classification:** Analyze uploaded images to help identify civic issues.
- **Image Upload:** Attach images as evidence when reporting problems.
- **GPS Location Integration:** Capture the geographical location of reported issues.
- **Interactive Map:** View reported civic issues on a map.
- **Issue Management:** Store and manage civic complaints through the backend.
- **Dashboard & Analytics:** Visualize civic issue information through charts and statistics.

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, CSS |
| Backend | Java 21, Spring Boot |
| AI Engine | Python, FastAPI, Scikit-learn |
| Image AI | CLIP |
| Machine Learning | Scikit-learn |
| Database | PostgreSQL |
| Maps | Interactive map integration |
| API Testing | Swagger UI |

## 🏗️ Project Architecture

```text
CivicLens-AI/
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── MapView.tsx
│   │   └── AnimatedCounter.tsx
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/civiclens/
│   │   │   └── resources/
│   │   └── test/
│   └── pom.xml
│
├── ai-engine/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── services/
│   │   └── main.py
│   └── datasets/
│
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

Install the following before running the project:

- Java 21
- Python 3.10+
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/SaniyaManiya/civiclens-ai.git
cd civiclens-ai
```

### 2. Start the Backend

```bash
cd backend
```

Configure your PostgreSQL database and set the required `DB_PASSWORD` environment variable.

Run the Spring Boot application:

```bash
.\mvnw.cmd spring-boot:run
```

Backend runs at:

`http://localhost:8080`

Swagger API documentation:

`http://localhost:8080/swagger-ui/index.html`

### 3. Start the AI Engine

Open a new terminal:

```bash
cd ai-engine
```

Create and activate a Python virtual environment:

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start FastAPI:

```bash
uvicorn app.main:app --reload --port 8000
```

AI Engine runs at:

`http://localhost:8000`

API documentation:

`http://localhost:8000/docs`

### 4. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at the Vite URL displayed in your terminal, usually:

`http://localhost:5173`

## 🧠 AI Capabilities

CivicLens AI uses Machine Learning to assist with civic issue identification.

- Text classification for identifying civic complaint categories.
- Image-based classification using CLIP.
- Prediction services exposed through FastAPI.
- Integration between the AI engine and Spring Boot backend.

## 🎯 Project Objectives

- Simplify civic issue reporting.
- Reduce manual effort in categorizing complaints.
- Improve visibility of public infrastructure issues.
- Support location-based civic issue tracking.
- Provide a centralized platform for civic issue management.

## 🔮 Future Enhancements

- Citizen and administrator authentication.
- Real-time complaint status notifications.
- Advanced AI classification and model improvements.
- Authority-side complaint management dashboard.
- Mobile application integration.
- Advanced analytics and reporting.

## 👩‍💻 Developer

**Saniya Maniyar**

GitHub: [@SaniyaManiya](https://github.com/SaniyaManiya)

## 📄 License

This project is developed for academic and educational purposes.
