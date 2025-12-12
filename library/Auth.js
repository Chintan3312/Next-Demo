import { users } from "./UsersDb.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SECRET = "MY_SECRET";

export async function loginUser({ email, password }) {
  const user = users.find((u) => u.email === email);
  if (!user) throw new Error("Invalid credentials");

  const hashed = await bcrypt.hash(password, 10);
  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new Error("Invalid credentials123");

  const token = jwt.sign({ email }, SECRET, { expiresIn: "1d" });

  return { token, email };
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}
