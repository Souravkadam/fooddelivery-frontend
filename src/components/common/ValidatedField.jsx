import React from "react";

// Bootstrap form control with is-valid / is-invalid state and inline error text.
const ValidatedField = ({
  label,
  name,
  value,
  error,
  onChange,
  type = "text",
  placeholder,
  icon,
  options,
  columnClass = "col-12",
  ...controlProps
}) => {
  const stateClass = error ? "is-invalid" : value ? "is-valid" : "";

  const control = options ? (
    <select
      className={`form-select ${stateClass}`}
      name={name}
      value={value}
      onChange={onChange}
      {...controlProps}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  ) : (
    <input
      type={type}
      className={`form-control ${stateClass}`}
      placeholder={placeholder}
      name={name}
      value={value}
      onChange={onChange}
      {...controlProps}
    />
  );

  const feedback = error && <div className="invalid-feedback">{error}</div>;

  return (
    <div className={columnClass}>
      <label className="form-label">
        {label} <span className="text-danger">*</span>
      </label>
      {icon ? (
        <div className="input-group">
          <span className="input-group-text">
            <i className={`bi ${icon}`}></i>
          </span>
          {control}
          {feedback}
        </div>
      ) : (
        <>
          {control}
          {feedback}
        </>
      )}
    </div>
  );
};

export default ValidatedField;
