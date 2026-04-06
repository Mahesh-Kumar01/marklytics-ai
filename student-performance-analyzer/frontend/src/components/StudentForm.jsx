import { useEffect, useState } from "react";
import ErrorMessage from "./ErrorMessage";

const defaultValues = {
  name: "",
  math: "",
  science: "",
  english: "",
  attendance: "",
  study_hours: ""
};

export default function StudentForm({ onSubmit, onReset, initialValues, loading }) {
  const [form, setForm] = useState(defaultValues);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (initialValues) {
      setForm({
        name: initialValues.name ?? "",
        math: initialValues.math ?? "",
        science: initialValues.science ?? "",
        english: initialValues.english ?? "",
        attendance: initialValues.attendance ?? "",
        study_hours: initialValues.study_hours ?? ""
      });
    }
  }, [initialValues]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    for (const [key, value] of Object.entries(form)) {
      if (String(value).trim() === "") {
        return `${key.replace("_", " ")} is required.`;
      }
    }
    const rangeChecks = [
      ["math", 0, 100],
      ["science", 0, 100],
      ["english", 0, 100],
      ["attendance", 0, 100],
      ["study_hours", 0, 12]
    ];

    for (const [field, min, max] of rangeChecks) {
      const num = Number(form[field]);
      if (Number.isNaN(num) || num < min || num > max) {
        return `${field.replace("_", " ")} must be between ${min} and ${max}.`;
      }
    }

    return "";
  };

  const submit = (event) => {
    event.preventDefault();
    const err = validate();
    setValidationError(err);
    if (err) return;
    onSubmit(form);
  };

  const reset = () => {
    setValidationError("");
    setForm(defaultValues);
    onReset();
  };

  return (
    <section className="card">
      <h2>Student Input</h2>
      <form className="form-grid" onSubmit={submit}>
        <label className="form-field">
          <span>Name</span>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter student name"
            disabled={loading}
          />
        </label>

        <label className="form-field">
          <span>Math Marks</span>
          <input
            type="number"
            name="math"
            value={form.math}
            onChange={handleChange}
            min="0"
            max="100"
            disabled={loading}
          />
        </label>

        <label className="form-field">
          <span>Science Marks</span>
          <input
            type="number"
            name="science"
            value={form.science}
            onChange={handleChange}
            min="0"
            max="100"
            disabled={loading}
          />
        </label>

        <label className="form-field">
          <span>English Marks</span>
          <input
            type="number"
            name="english"
            value={form.english}
            onChange={handleChange}
            min="0"
            max="100"
            disabled={loading}
          />
        </label>

        <label className="form-field">
          <span>Attendance (%)</span>
          <input
            type="number"
            name="attendance"
            value={form.attendance}
            onChange={handleChange}
            min="0"
            max="100"
            disabled={loading}
          />
        </label>

        <label className="form-field">
          <span>Study Hours/Day</span>
          <input
            type="number"
            name="study_hours"
            value={form.study_hours}
            onChange={handleChange}
            min="0"
            max="12"
            step="0.1"
            disabled={loading}
          />
        </label>

        <div className="button-row">
          <button type="submit" className="btn" disabled={loading}>
            {loading ? "Please wait..." : "Analyze"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={reset} disabled={loading}>
            Reset
          </button>
        </div>
      </form>

      {validationError ? <ErrorMessage message={validationError} /> : null}
    </section>
  );
}

