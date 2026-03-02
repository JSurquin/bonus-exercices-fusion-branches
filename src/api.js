// API REST – Service utilisateurs
const express = require("express");
const router = express.Router();

// GET /users
router.get("/", (req, res) => {
  res.json({ users: [], total: 0 });
});

// GET /users/:id
router.get("/:id", (req, res) => {
  res.json({ id: req.params.id, name: "Unknown" });
});

// POST /users
router.post("/", (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: "name and email required" });
  }
  res.status(201).json({ id: Date.now(), name, email });
});

module.exports = router;
