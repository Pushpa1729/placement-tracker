const OPTIONS = [['light', 'Light'], ['dark', 'Dark'], ['system', 'System']];

export default function ThemeToggle({ mode, onChange }) {
  return (
    <div className="toggle" role="group" aria-label="Theme">
      {OPTIONS.map(([value, label]) => (
        <button key={value} type="button" aria-pressed={mode === value} onClick={() => onChange(value)}>
          {label}
        </button>
      ))}
    </div>
  );
}
