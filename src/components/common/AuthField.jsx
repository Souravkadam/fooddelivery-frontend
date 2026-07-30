import React, { useState } from "react";

const AuthField = ({ label, type = "text", spacingClass = "mb-3", hint, ...inputProps }) => {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  const input = (
    <input
      type={isPassword && visible ? "text" : type}
      className="form-control auth-input"
      style={isPassword ? { borderRight: "none" } : undefined}
      {...inputProps}
    />
  );

  return (
    <div className={spacingClass}>
      <label className="form-label">{label}</label>
      {isPassword ? (
        <div className="input-group">
          {input}
          <button
            type="button"
            className="btn btn-outline-secondary"
            style={{ borderRadius: "0 10px 10px 0", borderLeft: "none" }}
            onClick={() => setVisible((prev) => !prev)}
          >
            <i className={`bi bi-eye${visible ? "-slash" : ""}`}></i>
          </button>
        </div>
      ) : (
        input
      )}
      {hint}
    </div>
  );
};

export default AuthField;
