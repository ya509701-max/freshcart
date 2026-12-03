export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
export const isEgyptPhone = (v) => /^01[0125][0-9]{8}$/.test(v);

export const rules = {
  name: (v) =>
    !v.trim() ? "Name is required." : v.trim().length < 3 ? "Name must be at least 3 characters." : "",
  email: (v) =>
    !v.trim() ? "Email is required." : !isEmail(v.trim()) ? "Enter a valid email address." : "",
  password: (v) =>
    !v
      ? "Password is required."
      : v.length < 6
      ? "Password must be at least 6 characters."
      : !/[A-Za-z]/.test(v) || !/\d/.test(v)
      ? "Password must contain letters and numbers."
      : "",
  loginPassword: (v) => (!v ? "Password is required." : ""),
  phone: (v) =>
    !v.trim()
      ? "Phone number is required."
      : !isEgyptPhone(v.trim())
      ? "Enter a valid Egyptian phone number (e.g. 01012345678)."
      : "",
  required: (label) => (v) => (!String(v).trim() ? `${label} is required.` : ""),
  confirm: (other) => (v) =>
    !v ? "Please confirm the password." : v !== other ? "Passwords do not match." : "",
};

/** validate(schema, values) -> object with a message for every failing field. */
export const validate = (schema, values) => {
  const errors = {};
  Object.keys(schema).forEach((key) => {
    const message = schema[key](values[key] ?? "");
    if (message) errors[key] = message;
  });
  return errors;
};
