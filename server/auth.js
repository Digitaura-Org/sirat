import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { getAdminByUsername } from "./db.js";
import { jwtSecret } from "./config.js";

const TOKEN_EXPIRES = "7d";

export function signToken(payload) {
  return jwt.sign(payload, jwtSecret, { expiresIn: TOKEN_EXPIRES });
}

function readToken(req) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  try {
    return jwt.verify(header.slice(7), jwtSecret);
  } catch {
    return undefined;
  }
}

/** Admin routes. User tokens are signed with the same secret, so the role is checked too. */
export function authMiddleware(req, res, next) {
  const payload = readToken(req);
  if (payload === null) return res.status(401).json({ error: "Unauthorized" });
  if (!payload) return res.status(401).json({ error: "Invalid or expired token" });
  if (payload.role !== "admin") return res.status(403).json({ error: "Forbidden" });
  req.admin = payload;
  next();
}

/** Signed-in app users (for syncing their own data). */
export function userAuthMiddleware(req, res, next) {
  const payload = readToken(req);
  if (payload === null) return res.status(401).json({ error: "Unauthorized" });
  if (!payload || payload.role !== "user" || !payload.sub) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
  req.user = payload;
  next();
}

const USER_TOKEN_EXPIRES = "90d";

export function signUserToken(user) {
  return jwt.sign({ sub: user.id, email: user.email, role: "user" }, jwtSecret, { expiresIn: USER_TOKEN_EXPIRES });
}

export const hashPassword = (password) => bcrypt.hash(password, 10);
export const checkPassword = (password, hash) => bcrypt.compare(password, hash);

export async function login(username, password) {
  const admin = await getAdminByUsername(username);
  if (!admin) return null;
  const ok = await bcrypt.compare(password, admin.passwordHash);
  if (!ok) return null;
  return signToken({ username: admin.username, role: "admin" });
}
