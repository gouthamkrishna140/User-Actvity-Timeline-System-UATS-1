import asyncHandler from "express-async-handler";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/UserModel.js";
import activityLogger from "../middleware/ActivityLogger.js";

// ── Helper: generate JWT ──────────────────────────────────────────────────────
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// ─── POST /api/users/register ─────────────────────────────────────────────────
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const trimmedName = name?.trim();
  const trimmedEmail = email?.trim().toLowerCase();
  if (!trimmedName || !trimmedEmail || !password) {
    res.status(400);
    throw new Error("Name, email and password are required");
  }

  const userExists = await User.findOne({ email: trimmedEmail });
  if (userExists) {
    res.status(400);
    throw new Error("User with this email already exists");
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name: trimmedName,
    email: trimmedEmail,
    password: hashedPassword,
    role: role || "viewer",
  });

  // Log the registration event
  activityLogger.log({
    user: user.name,
    action: "STATUS_CHANGE",
    targetObject: "Account",
    metadata: { event: "User registered", role: user.role },
    ipAddress: req.ip,
    userAgent: req.headers["user-agent"],
  });

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    },
  });
});

// ─── POST /api/users/login ────────────────────────────────────────────────────
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const trimmedEmail = email?.trim().toLowerCase();
  if (!trimmedEmail || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email: trimmedEmail }).select("+password");

  if (!user || !(await bcrypt.compare(password, user.password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error("Your account has been deactivated");
  }

  // Log login event
  activityLogger.log({
    user: user.name,
    action: "STATUS_CHANGE",
    targetObject: "Account",
    metadata: { event: "User logged in" },
    ipAddress: req.ip,
    userAgent: req.headers["user-agent"],
  });

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    },
  });
});

// ─── GET /api/users/profile ───────────────────────────────────────────────────
export const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.status(200).json({ success: true, data: user });
});

// ─── PUT /api/users/profile ───────────────────────────────────────────────────
export const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const { name, email, password } = req.body;
  const trimmedEmail = email?.trim().toLowerCase();

  if (trimmedEmail && trimmedEmail !== user.email) {
    const emailTaken = await User.findOne({ email: trimmedEmail });
    if (emailTaken) {
      res.status(400);
      throw new Error("Email is already in use");
    }
    user.email = trimmedEmail;
  }

  if (name?.trim()) user.name = name.trim();
  if (password) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
  }

  const updated = await user.save();

  activityLogger.log({
    user: updated.name,
    action: "CONTENT_UPDATE",
    targetObject: "Profile",
    metadata: {
      updatedFields: Object.keys(req.body).filter((k) => k !== "password"),
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Profile updated",
    data: {
      _id: updated._id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      token: generateToken(updated._id),
    },
  });
});

// ─── GET /api/users — Admin only ──────────────────────────────────────────────
export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: users });
});

// ─── DELETE /api/users/:id — Admin only ──────────────────────────────────────
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  await user.deleteOne();

  res.status(200).json({ success: true, message: "User deleted successfully" });
});
