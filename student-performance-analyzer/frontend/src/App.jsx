import { useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import StudentForm from "./components/StudentForm";
import ResultCard from "./components/ResultCard";
import Charts from "./components/Charts";
import PredictionPanel from "./components/PredictionPanel";
import Loader from "./components/Loader";
import ErrorMessage from "./components/ErrorMessage";
import ThemeToggle from "./components/ThemeToggle";

const STORAGE_KEYS = {
  studentData: "spa_student_data",
  result: "spa_result",
  prediction: "spa_prediction",
  theme: "spa_theme"
};

function gradeFromAverage(avg) {
  if (avg >= 85) return "A";
  if (avg >= 70) return "B";
  if (avg >= 55) return "C";
  return "D";
}

function safeParse(item) {
  try {
    return JSON.parse(item);
  } catch {
    return null;
  }
}

export default function App() {
  const [studentData, setStudentData] = useState(null);
  const [result, setResult] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
    const savedStudent = safeParse(localStorage.getItem(STORAGE_KEYS.studentData));
    const savedResult = safeParse(localStorage.getItem(STORAGE_KEYS.result));
    const savedPrediction = safeParse(localStorage.getItem(STORAGE_KEYS.prediction));

    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
    }
    if (savedStudent) setStudentData(savedStudent);
    if (savedResult) setResult(savedResult);
    if (savedPrediction) setPrediction(savedPrediction);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  const hasData = useMemo(() => Boolean(studentData && result), [studentData, result]);

  const handleFormSubmit = (values) => {
    setError("");
    setPrediction(null);

    const total = Number(values.math) + Number(values.science) + Number(values.english);
    const average = Number((total / 3).toFixed(2));
    const grade = gradeFromAverage(average);

    const normalizedData = {
      name: values.name,
      math: Number(values.math),
      science: Number(values.science),
      english: Number(values.english),
      attendance: Number(values.attendance),
      study_hours: Number(values.study_hours)
    };

    const computedResult = { total, average, grade };

    setStudentData(normalizedData);
    setResult(computedResult);

    localStorage.setItem(STORAGE_KEYS.studentData, JSON.stringify(normalizedData));
    localStorage.setItem(STORAGE_KEYS.result, JSON.stringify(computedResult));
    localStorage.removeItem(STORAGE_KEYS.prediction);
  };

  const handleReset = () => {
    setStudentData(null);
    setResult(null);
    setPrediction(null);
    setError("");

    localStorage.removeItem(STORAGE_KEYS.studentData);
    localStorage.removeItem(STORAGE_KEYS.result);
    localStorage.removeItem(STORAGE_KEYS.prediction);
  };

  const handlePredictionSuccess = (data) => {
    setPrediction(data);
    localStorage.setItem(STORAGE_KEYS.prediction, JSON.stringify(data));
  };

  const handleDownloadPdf = () => {
    if (!studentData || !result) return;

    const doc = new jsPDF();
    const lines = [
      "Student Performance Analyzer Report",
      "",
      `Name: ${studentData.name}`,
      `Math: ${studentData.math}`,
      `Science: ${studentData.science}`,
      `English: ${studentData.english}`,
      `Attendance: ${studentData.attendance}%`,
      `Study Hours/Day: ${studentData.study_hours}`,
      "",
      `Total: ${result.total}`,
      `Average: ${result.average}`,
      `Grade: ${result.grade}`
    ];

    if (prediction) {
      lines.push(
        "",
        "ML Prediction",
        `Predicted Score: ${prediction.predicted_score}`,
        `Result: ${prediction.result}`,
        `Predicted Grade: ${prediction.grade}`,
        `Suggestion: ${prediction.suggestion}`
      );
    }

    doc.setFontSize(15);
    doc.text(lines, 12, 18);
    doc.save(`${studentData.name.replace(/\s+/g, "_") || "student"}_report.pdf`);
  };

  return (
    <div className="app-shell">
      <div className="background-orb orb-one" />
      <div className="background-orb orb-two" />

      <main className="container glass-card fade-in">
        <header className="header-row">
          <div>
            <h1>Student Performance Analyzer</h1>
            <p>Analyze marks, visualize performance, and get AI predictions.</p>
          </div>
          <ThemeToggle
            theme={theme}
            onToggle={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
          />
        </header>

        <StudentForm
          onSubmit={handleFormSubmit}
          onReset={handleReset}
          initialValues={studentData}
          loading={loading}
        />

        {error ? <ErrorMessage message={error} /> : null}
        {loading ? <Loader /> : null}

        {hasData ? (
          <section className="results-grid">
            <ResultCard name={studentData.name} result={result} />
            <Charts
              marks={{
                math: studentData.math,
                science: studentData.science,
                english: studentData.english
              }}
            />
          </section>
        ) : null}

        {hasData ? (
          <PredictionPanel
            studentData={studentData}
            setLoading={setLoading}
            setError={setError}
            onPrediction={handlePredictionSuccess}
            prediction={prediction}
            loading={loading}
          />
        ) : null}

        {hasData ? (
          <div className="actions-row">
            <button type="button" className="btn btn-accent" onClick={handleDownloadPdf} disabled={loading}>
              Download Report
            </button>
          </div>
        ) : null}
      </main>
    </div>
  );
}

