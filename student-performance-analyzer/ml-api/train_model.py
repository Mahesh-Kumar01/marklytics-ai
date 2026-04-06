import os
from dataclasses import dataclass

import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler


DATASET_PATH = os.path.join(os.path.dirname(__file__), "dataset.csv")
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")


def grade_from_score(score: float) -> str:
    if score >= 85:
        return "A"
    if score >= 70:
        return "B"
    if score >= 55:
        return "C"
    return "D"


def clamp(x: float, lo: float, hi: float) -> float:
    return float(max(lo, min(hi, x)))


@dataclass
class DatasetConfig:
    n_rows: int = 1200
    seed: int = 42


def generate_dataset(cfg: DatasetConfig) -> pd.DataFrame:
    rng = np.random.default_rng(cfg.seed)

    # Inputs
    math = rng.normal(loc=68, scale=18, size=cfg.n_rows)
    science = rng.normal(loc=66, scale=18, size=cfg.n_rows)
    english = rng.normal(loc=70, scale=16, size=cfg.n_rows)
    attendance = rng.normal(loc=82, scale=12, size=cfg.n_rows)
    study_hours = rng.normal(loc=3.0, scale=1.2, size=cfg.n_rows)

    math = np.clip(math, 0, 100)
    science = np.clip(science, 0, 100)
    english = np.clip(english, 0, 100)
    attendance = np.clip(attendance, 0, 100)
    study_hours = np.clip(study_hours, 0, 8)

    # Target score: weighted subjects + attendance + study time + noise
    base = 0.32 * math + 0.33 * science + 0.35 * english
    att_bonus = 0.10 * attendance
    study_bonus = 3.5 * study_hours
    noise = rng.normal(loc=0, scale=6.0, size=cfg.n_rows)

    final_score = base + att_bonus + study_bonus + noise - 12.0  # shift down to produce realistic fails
    final_score = np.clip(final_score, 0, 100)

    # Pass/fail rule (ground truth) + mild randomness
    pass_prob = 1 / (1 + np.exp(-(final_score - 50) / 7))
    pass_prob = np.clip(pass_prob + (attendance - 70) / 200, 0, 1)
    result = rng.binomial(1, pass_prob, size=cfg.n_rows)
    result_label = np.where(result == 1, "Pass", "Fail")

    grades = np.array([grade_from_score(s) for s in final_score])

    df = pd.DataFrame(
        {
            "math": np.round(math, 1),
            "science": np.round(science, 1),
            "english": np.round(english, 1),
            "attendance": np.round(attendance, 1),
            "study_hours": np.round(study_hours, 2),
            "final_score": np.round(final_score, 1),
            "result": result_label,
            "grade": grades,
        }
    )
    return df


def ensure_dataset_exists() -> pd.DataFrame:
    if os.path.exists(DATASET_PATH):
        df = pd.read_csv(DATASET_PATH)
        expected = {
            "math",
            "science",
            "english",
            "attendance",
            "study_hours",
            "final_score",
            "result",
            "grade",
        }
        if expected.issubset(set(df.columns)) and len(df) >= 50:
            return df

    df = generate_dataset(DatasetConfig())
    df.to_csv(DATASET_PATH, index=False)
    return df


def train_and_save(df: pd.DataFrame) -> None:
    feature_cols = ["math", "science", "english", "attendance", "study_hours"]
    X = df[feature_cols].astype(float)
    y_score = df["final_score"].astype(float)
    y_result = (df["result"].astype(str).str.lower() == "pass").astype(int)

    X_train, X_test, y_score_train, y_score_test = train_test_split(
        X, y_score, test_size=0.2, random_state=42
    )
    X_train2, X_test2, y_res_train, y_res_test = train_test_split(
        X, y_result, test_size=0.2, random_state=42
    )

    score_model = Pipeline(
        steps=[
            ("scaler", StandardScaler()),
            ("model", LinearRegression()),
        ]
    )
    score_model.fit(X_train, y_score_train)

    result_model = Pipeline(
        steps=[
            ("scaler", StandardScaler()),
            ("model", LogisticRegression(max_iter=2000)),
        ]
    )
    result_model.fit(X_train2, y_res_train)

    bundle = {
        "feature_cols": feature_cols,
        "score_model": score_model,
        "result_model": result_model,
        "meta": {
            "dataset_rows": int(len(df)),
            "score_r2_test": float(score_model.score(X_test, y_score_test)),
            "result_acc_test": float(result_model.score(X_test2, y_res_test)),
        },
    }

    joblib.dump(bundle, MODEL_PATH)
    print("Saved:", MODEL_PATH)
    print("Metrics:", bundle["meta"])


if __name__ == "__main__":
    df0 = ensure_dataset_exists()
    train_and_save(df0)

