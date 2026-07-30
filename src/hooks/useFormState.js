import { useState } from "react";

// Controlled form values plus per-field errors that clear as the user types.
export const useFormState = (initialValues) => {
  const [data, setData] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const onChange = (event) => {
    const { name, value } = event.target;
    setData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: "" } : prev));
  };

  return { data, setData, errors, setErrors, onChange };
};
