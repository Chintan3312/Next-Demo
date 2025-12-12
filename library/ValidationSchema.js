import * as yup from "yup";
import { emailField, passwordField } from "./AllSchemaInstance";

export const loginSchema = yup.object({
  email: emailField,
  password: passwordField,
});
