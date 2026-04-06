export default function Loader() {
  return (
    <div className="loader-wrap" aria-live="polite" aria-label="Loading">
      <div className="spinner" />
      <span>Loading prediction...</span>
    </div>
  );
}

