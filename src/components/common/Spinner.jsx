import React from "react";

const Spinner = ({ message }) => (
  <div className="text-center py-5">
    <div className="spinner-border text-primary" role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
    {message && <p className="mt-3 text-muted">{message}</p>}
  </div>
);

export default Spinner;
