import { useId } from "react";
import { Link } from "react-router-dom";
import { Terminal, CheckCircle2 } from "lucide-react";
import "./AuthTheme.css";

export function AuthShell({
  headline,
  highlight,
  sub,
  points = [],
  children,
}) {
  return (
    <div className="auth-page">
      <div aria-hidden="true" className="auth-blob one" />
      <div aria-hidden="true" className="auth-blob two" />
      {Array.from({ length: 16 }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="auth-spark"
          style={{
            left: `${(index * 41 + 5) % 100}%`,
            top: `${35 + ((index * 29) % 60)}%`,
            fontSize: 9 + ((index * 3) % 9),
            animationDelay: `${(index % 8) * 0.9}s`,
          }}
        >
          ✦
        </span>
      ))}

      <aside className="auth-side">
        <div aria-hidden="true" className="auth-ring" />
        <div aria-hidden="true" className="auth-ring inner" />
        <Link to="/" className="auth-logo">
          <span className="auth-badge">
            <Terminal size={20} />
          </span>
          <span>
            code<span className="auth-gold-text">pilot</span>
          </span>
        </Link>
        <div className="auth-copy">
          <h1>
            <span className="auth-gold-text">{headline}</span>
            {highlight && (
              <>
                <br />
                <span className="auth-gold-text">{highlight}</span>
              </>
            )}
          </h1>
          <p>{sub}</p>
          <ul className="auth-points">
            {points.map((point) => (
              <li key={point}>
                <CheckCircle2 size={18} />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-card-inner">{children}</div>
        </div>
      </main>
    </div>
  );
}

export function CardHeader({ icon: Icon, title, subtitle }) {
  return (
    <div className="auth-header">
      {Icon && (
        <div className="auth-badge">
          <Icon size={26} />
        </div>
      )}
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

export function Field({
  label,
  icon: Icon,
  right,
  labelRight,
  id,
  delay = 0,
  ...inputProps
}) {
  const autoId = useId();
  const inputId = id || inputProps.name || autoId;

  return (
    <div style={delay ? { animationDelay: `${delay}s` } : undefined}>
      {labelRight ? (
        <div className="auth-label-row">
          <label className="auth-label" htmlFor={inputId}>
            {label}
          </label>
          {labelRight}
        </div>
      ) : (
        <label className="auth-label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className="auth-input-wrap">
        {Icon && <Icon size={18} />}
        <input id={inputId} {...inputProps} />
        {right}
      </div>
    </div>
  );
}

export function CheckBox({ children, ...inputProps }) {
  return (
    <label className="auth-check">
      <input type="checkbox" {...inputProps} />
      <span>{children}</span>
    </label>
  );
}

export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div role="alert" className="auth-error">
      {message}
    </div>
  );
}

export function SubmitButton({ loading, loadingText, children }) {
  return (
    <button type="submit" disabled={loading} className="auth-submit">
      {loading && <span className="auth-loader" />}
      {loading ? loadingText : children}
    </button>
  );
}

export function Divider({ children }) {
  return <div className="auth-divider">{children}</div>;
}
