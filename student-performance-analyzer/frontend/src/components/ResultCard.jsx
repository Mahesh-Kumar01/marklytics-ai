export default function ResultCard({ name, result }) {
  return (
    <section className="card result-card">
      <h2>Performance Summary</h2>
      <p className="muted">Student: {name}</p>

      <div className="metric-grid">
        <article className="metric">
          <span>Total Marks</span>
          <strong>{result.total}</strong>
        </article>
        <article className="metric">
          <span>Average Marks</span>
          <strong>{result.average}</strong>
        </article>
        <article className="metric">
          <span>Grade</span>
          <strong>{result.grade}</strong>
        </article>
      </div>
    </section>
  );
}

