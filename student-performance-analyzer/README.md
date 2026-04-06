## Student Performance Analyzer (React + Flask ML)

A production-ready web app to analyze student marks, visualize results, and get ML-based predictions with improvement suggestions.

### Folder structure

```
student-performance-analyzer/
  frontend/
  ml-api/
  README.md
```

---

## Backend (Flask + Scikit-learn)

### Setup + run (Windows / PowerShell)

```bash
cd student-performance-analyzer/ml-api
pip install flask pandas scikit-learn numpy joblib
python train_model.py
python app.py
```

The API will run at `http://127.0.0.1:5000`.

Test quickly:

```bash
python -c "import requests; print(requests.post('http://127.0.0.1:5000/predict', json={'math':80,'science':75,'english':90,'attendance':85,'study_hours':4}).json())"
```

---

## Frontend (React + Vite)

### Setup + run

```bash
cd student-performance-analyzer/frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

---

## Notes

- The frontend uses Axios with base URL `http://127.0.0.1:5000`.
- The backend enables CORS for local development.
- The ML models are trained via `train_model.py` and saved into `ml-api/model.pkl`.

