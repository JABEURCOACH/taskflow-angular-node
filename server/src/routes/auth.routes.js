const router = require("express").Router();
const User = require("../models/user.model");
const { requireAuth, signToken } = require("../middleware/auth");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !EMAIL_RE.test(email || "") || !password || password.length < 8) {
      return res.status(400).json({
        message: "Name, a valid email and a password of at least 8 characters are required",
      });
    }
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: signToken(user.id), user });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const user = await User.findOne({ email: (email || "").toLowerCase() }).select("+password");
    if (!user || !(await user.checkPassword(password || ""))) {
      return res.status(401).json({ message: "Wrong email or password" });
    }
    res.json({ token: signToken(user.id), user });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
