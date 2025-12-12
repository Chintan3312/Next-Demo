import * as yup from "yup";

export const emailField = yup
  .string()
  .email("Invalid email format")
  .required("Email is required")
  .matches(
    /^[\w.-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/,
    "Only alphabets and numbers are allowed"
  );

export const passwordField = yup
  .string()
  .required("Password is required")
  .min(6, "Password must be at least 6 characters")
  .max(30, "Password cannot exceed 30 characters")
  .matches(
    /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()_+])[A-Za-z\d!@#$%^&*()_+]+$/,
    "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
  );


