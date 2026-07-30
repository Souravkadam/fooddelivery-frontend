import React from "react";

const EmptyState = ({ icon, image, title, description, descriptionClass = "text-muted small", children }) => (
  <div className="text-center py-5">
    {image && <img src={image} alt={title} height={80} width={80} className="mb-3 opacity-50" />}
    {icon && <i className={`bi ${icon} fs-1 text-muted d-block mb-3`}></i>}
    <h5 className="text-muted">{title}</h5>
    {description && <p className={descriptionClass}>{description}</p>}
    {children}
  </div>
);

export default EmptyState;
