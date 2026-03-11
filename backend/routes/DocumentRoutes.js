import express from "express";
import {
  uploadDocument,
  getAllDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument,
  approveDocument,
  changeStatus,
} from "../controllers/DocumentController.js";
import { protect, adminOnly } from "../middleware/AuthMiddleware.js";

const router = express.Router();

// All document routes are protected (must be logged in)
router.post("/", protect, uploadDocument);
router.get("/", protect, getAllDocuments);
router.get("/:id", protect, getDocumentById);
router.put("/:id", protect, updateDocument);
router.delete("/:id", protect, deleteDocument);

// Admin only — approve/reject & status change
router.put("/:id/approve", protect, adminOnly, approveDocument);
router.put("/:id/status", protect, adminOnly, changeStatus);

export default router;
