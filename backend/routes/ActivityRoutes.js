import express from "express";
import {
  getActivities,
  getActivityStats,
  getUsers,
  createActivity,
  deleteActivity,
} from "../controllers/ActivityController.js";
import { protect, adminOnly } from "../middleware/AuthMiddleware.js";

const router = express.Router();

// All activity routes are protected
router.get("/", protect, getActivities);
router.get("/stats", protect, getActivityStats);
router.get("/users", protect, getUsers);

// Admin only — manual create / delete log entries
router.post("/", protect, adminOnly, createActivity);
router.delete("/:id", protect, adminOnly, deleteActivity);

export default router;
