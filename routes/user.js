const express = require("express");
const jwt = require("jsonwebtoken");

const router = express.Router();
const User = require("../models/user");
const { authenticate, authorize } = require("../middlewares/auth");

// Never send password hashes back to the client
const withoutPassword = (user) => {
  const safeUser = user.toJSON();
  delete safeUser.password;
  return safeUser;
};

const signToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });

const sendUserError = (res, error, fallbackMessage) => {
  if (error.name === "SequelizeUniqueConstraintError") {
    return res
      .status(409)
      .json({ message: "A user with that email already exists" });
  }

  if (error.name === "SequelizeValidationError") {
    return res.status(400).json({
      message: error.errors.map((e) => e.message).join(", "),
    });
  }

  console.error(fallbackMessage, error);

  return res.status(500).json({
    message: fallbackMessage,
    error: error.message,
  });
};

// Public registration. Only name/email/password are accepted — role and
// isActive always come from the model defaults, so nobody can self-promote.
router.post("/users", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!password || password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const user = await User.create({ name, email, password });

    return res.status(201).json({
      message: "User created successfully",
      user: withoutPassword(user),
    });
  } catch (error) {
    return sendUserError(res, error, "Unable to create user");
  }
});

// Issues the JWT that the authenticate/authorize middlewares expect.
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ where: { email } });

    if (!user || !(await user.validPassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "This account is disabled" });
    }

    return res.json({
      message: "Login successful",
      token: signToken(user),
      user: withoutPassword(user),
    });
  } catch (error) {
    return sendUserError(res, error, "Unable to log in");
  }
});

router.get("/users", authenticate, authorize, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password"] },
    });

    return res.json({ message: "users retrieved successfully", users });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "error retrieving users: " + error.message });
  }
});

router.get("/user/:id", authenticate, authorize, async (req, res) => {
  try {
    const { id } = req.params;

    const foundUser = await User.findOne({
      where: { id: id },
      attributes: { exclude: ["password"] },
    });

    if (!foundUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res
      .status(200)
      .json({ message: "The user found successfully", foundUser });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "error retrieving user: " + error.message });
  }
});

// Admin-only role management, so promotion never happens through registration.
router.patch("/users/:id/role", authenticate, authorize, async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!["user", "admin"].includes(role)) {
      return res
        .status(400)
        .json({ message: 'role must be either "user" or "admin"' });
    }

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.role = role;
    await user.save();

    return res.json({
      message: `User role updated to ${role}`,
      user: withoutPassword(user),
    });
  } catch (error) {
    return sendUserError(res, error, "Unable to update user role");
  }
});

module.exports = router;
