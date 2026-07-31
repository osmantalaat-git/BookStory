const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userSchema");
const { cookieAuth } = require("../auth/middleware");

const getSecret = () => process.env.JWT_SECRET || process.env.SECRET_KEY;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const publicUser = (user) => ({
  id: user._id,
  email: user.email,
  name: user.name,
  role: user.role,
});

router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ message: "Email, name and password are required" });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      name: name.trim(),
      role: "user",
    });

    const token = jwt.sign(
      { email: newUser.email, id: newUser._id, role: newUser.role },
      getSecret(),
      { expiresIn: "1w" }
    );

    res.cookie("token", token, cookieOptions);
    return res.status(201).json({
      message: "User registered successfully",
      user: publicUser(newUser),
      token,
      role: newUser.role,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const role = (user.role || "user").trim();
    const token = jwt.sign(
      { email: user.email, id: user._id, role },
      getSecret(),
      { expiresIn: "1w" }
    );

    res.cookie("token", token, cookieOptions);

    const redirect = role === "admin" ? "/admin" : "/";
    return res.status(200).json({
      message: "Signed in successfully",
      user: publicUser(user),
      token,
      role,
      redirect,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get("/verify", cookieAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Token valid",
      user: publicUser(user),
    });
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  return res.status(200).json({ message: "Logged out successfully" });
});

router.get("/:id", cookieAuth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
