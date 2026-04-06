export default function ThemeToggle({ theme, onToggle }) {
  return (
    <button type="button" className="theme-toggle" onClick={onToggle} aria-label="Toggle theme">
      {theme === "light" ? "Dark Mode" : "Light Mode"}
    </button>
  );
}

