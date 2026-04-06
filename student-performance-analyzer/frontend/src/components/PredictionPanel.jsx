import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:5000",
  timeout: 8000
});

export default function PredictionPanel({
  studentData,
  setLoading,
  setError,
  onPrediction,
  prediction,
  loading
}) {
  const getPrediction = async () => {
    setError("");
    setLoading(true);

    try {
      const payload = {
        math: Number(studentData.math),
        science: Number(studentData.science),
        english: Number(studentData.english),
        attendance: Number(studentData.attendance),
        study_hours: Number(studentData.study_hours)
      };

      const { data } = await api.post("/predict", payload);
      onPrediction(data);
    } catch (error) {
      const serverError = error?.response?.data?.error;
      setError(serverError || "Prediction API failed. Ensure Flask server is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card prediction-panel">
      <div className="prediction-header">
        <h2>AI Prediction</h2>
        <button type="button" className="btn" onClick={getPrediction} disabled={loading}>
          {loading ? "Predicting..." : "Predict Performance"}
        </button>
      </div>

      {prediction ? (
        <div className="prediction-grid">
          <article className="metric">
            <span>Predicted Score</span>
            <strong>{prediction.predicted_score}</strong>
          </article>
          <article className="metric">
            <span>Result</span>
            <strong>{prediction.result}</strong>
          </article>
          <article className="metric">
            <span>Predicted Grade</span>
            <strong>{prediction.grade}</strong>
          </article>
          <article className="suggestion">
            <span>Suggestion</span>
            <p>{prediction.suggestion}</p>
          </article>
        </div>
      ) : (
        <p className="muted">Run prediction to see AI-generated score and suggestions.</p>
      )}
    </section>
  );
}

