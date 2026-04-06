import os
from typing import Any, Dict, Tuple

import joblib
import numpy as np
from flask import Flask, jsonify, request


APP_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.join(APP_DIR, "model.pkl")


def clamp(x: float, lo: float, hi: float) -> float:
    return float(max(lo, min(hi, x)))


def grade_from_score(score: float) -> str:
    if score >= 85:
        return "A"
    if score >= 70:
        return "B"
    if score >= 55:
        return "C"
    return "D"


def validate_payload(payload: Dict[str, Any]) -> Tuple[Dict[str, float], str]:
    required = ["math", "science", "english", "attendance", "study_hours"]
    for k in required:
        if k not in payload:
            return {}, f"Missing field: {k}"

    try:
        math = float(payload["math"])
        science = float(payload["science"])
        english = float(payload["english"])
        attendance = float(payload["attendance"])
        study_hours = float(payload["study_hours"])
    except (TypeError, ValueError):
        return {}, "All fields must be numbers."

    # Soft clamp to keep the API resilient
    math = clamp(math, 0, 100)
    science = clamp(science, 0, 100)
    english = clamp(english, 0, 100)
    attendance = clamp(attendance, 0, 100)
    study_hours = clamp(study_hours, 0, 12)

    return (
        {
            "math": math,
            "science": science,
            "english": english,
            "attendance": attendance,
            "study_hours": study_hours,
        },
        "",
    )


def build_suggestion(x: Dict[str, float], predicted_score: float, predicted_pass: bool) -> str:
    weak_subjects = sorted(
        [("Math", x["math"]), ("Science", x["science"]), ("English", x["english"])],
        key=lambda t: t[1],
    )

    lowest_name, lowest_score = weak_subjects[0]
    parts = []

    if x["attendance"] < 75:
        parts.append("Improve attendance to 75%+ for consistent learning.")
    if x["study_hours"] < 3:
        parts.append("Increase study hours by 1–2 hrs/day for better retention.")
    if lowest_score < 60:
        parts.append(f"Focus on {lowest_name}: revise basics and practice daily problems.")
    if predicted_score >= 85:
        parts.append("Keep your current routine—add weekly mock tests to stay sharp.")
    elif predicted_score >= 70:
        parts.append("Add 30 minutes of targeted revision on your weakest subject daily.")
    else:
        parts.append("Build a simple study plan: 45–60 min per subject + short review at night.")

    if not predicted_pass:
        parts.append("Prioritize fundamentals and solve previous-year questions to raise your baseline.")

    # Make it one readable paragraph.
    return " ".join(parts[:4])


def load_bundle() -> Dict[str, Any]:
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            "model.pkl not found. Run: python train_model.py (inside ml-api)."
        )
    return joblib.load(MODEL_PATH)


bundle = load_bundle()
feature_cols = bundle["feature_cols"]
score_model = bundle["score_model"]
result_model = bundle["result_model"]


app = Flask(__name__)


@app.after_request
def add_cors_headers(resp):
    resp.headers["Access-Control-Allow-Origin"] = "*"
    resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
    resp.headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"
    return resp


@app.route("/predict", methods=["POST", "OPTIONS"])
def predict():
    if request.method == "OPTIONS":
        return jsonify({"ok": True})

    payload = request.get_json(silent=True) or {}
    x, err = validate_payload(payload)
    if err:
        return jsonify({"error": err}), 400

    X = np.array([[x[c] for c in feature_cols]], dtype=float)

    predicted_score = float(score_model.predict(X)[0])
    predicted_score = clamp(predicted_score, 0, 100)

    pass_proba = float(result_model.predict_proba(X)[0, 1])
    predicted_pass = pass_proba >= 0.5
    result_label = "Pass" if predicted_pass else "Fail"

    grade = grade_from_score(predicted_score)
    suggestion = build_suggestion(x, predicted_score, predicted_pass)

    return jsonify(
        {
            "predicted_score": int(round(predicted_score)),
            "result": result_label,
            "grade": grade,
            "suggestion": suggestion,
        }
    )


@app.route("/", methods=["GET"])
def health():
    return jsonify(
        {
            "status": "ok",
            "model_loaded": True,
            "meta": bundle.get("meta", {}),
        }
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)

