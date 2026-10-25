import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { getAdminByUsername } from "./db.js";
import { jwtSecret } from "./config.js";

const TOKEN_EXPIRES = "7d";

export function signToken(payload) {
  return jwt.sign(payload, jwtSecret, { expiresIn: TOKEN_EXPIRES });
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    req.admin = jwt.verify(header.slice(7), jwtSecret);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

export async function login(username, password) {
  const admin = await getAdminByUsername(username);
  if (!admin) return null;
  const ok = await bcrypt.compare(password, admin.passwordHash);
  if (!ok) return null;
  return signToken({ username: admin.username, role: "admin" });
}
