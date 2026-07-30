import React from "react";
import "./AuthCard.css";

const AuthCard = ({
  emoji,
  title,
  subtitle,
  onSubmit,
  loading,
  submitIcon,
  submitLabel,
  loadingLabel,
  footer,
  children,
}) => (
  <div className="auth-page">
    <div className="auth-card card w-100">
      <div className="auth-header">
        <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>{emoji}</div>
        <h4>{title}</h4>
        <p>{subtitle}</p>
      </div>

      <div className="auth-body">
        <form onSubmit={onSubmit}>
          {children}

          <button type="submit" className="btn btn-primary auth-btn w-100 mb-3" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                {loadingLabel}
              </>
            ) : (
              <>
                <i className={`bi ${submitIcon} me-2`}></i>
                {submitLabel}
              </>
            )}
          </button>

          <p className="text-center text-muted mb-0" style={{ fontSize: "0.9rem" }}>
            {footer}
          </p>
        </form>
      </div>
    </div>
  </div>
);

export default AuthCard;
