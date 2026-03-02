// Module d'authentification
const crypto = require("crypto");

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function generateToken(userId) {
  const payload = `${userId}:${Date.now()}`;
  return Buffer.from(payload).toString("base64");
}

function verifyToken(token) {
  try {
    const decoded = Buffer.from(token, "base64").toString("utf8");
    const [userId] = decoded.split(":");
    return { valid: true, userId: parseInt(userId) };
  } catch {
    return { valid: false };
  }
}

module.exports = { hashPassword, generateToken, verifyToken };
