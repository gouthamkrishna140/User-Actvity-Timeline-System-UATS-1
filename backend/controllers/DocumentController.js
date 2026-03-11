import asyncHandler from "express-async-handler";
import Document from "../models/DocumentModel.js";
import activityLogger from "../middleware/ActivityLogger.js";

// ─── POST /api/documents ──────────────────────────────────────────────────────
export const uploadDocument = asyncHandler(async (req, res) => {
  const { filename, fileType, size } = req.body;
  const trimmedFilename = typeof filename === "string" ? filename.trim() : "";

  if (!trimmedFilename) {
    res.status(400);
    throw new Error("Filename is required");
  }

  const document = await Document.create({
    filename: trimmedFilename,
    fileType: fileType || "pdf",
    size: size || "unknown",
    uploadedBy: req.user.name,
    status: "pending",
    ocrStatus: "not_started",
  });

  // Log upload — fire and forget
  activityLogger.log({
    user: req.user.name,
    action: "DOCUMENT_UPLOAD",
    targetObject: trimmedFilename,
    metadata: { documentId: document._id, fileType, size },
    ipAddress: req.ip,
    userAgent: req.headers["user-agent"],
  });

  // Simulate async OCR pipeline
  setTimeout(() => {
    activityLogger.log({
      user: "System",
      action: "OCR_PROCESSING",
      targetObject: trimmedFilename,
      metadata: { documentId: document._id, triggeredBy: req.user.name },
    });

    Document.findByIdAndUpdate(document._id, {
      ocrStatus: "processing",
    }).exec();

    setTimeout(async () => {
      activityLogger.log({
        user: "System",
        action: "OCR_COMPLETED",
        targetObject: trimmedFilename,
        metadata: { documentId: document._id, confidence: "97%", pages: 1 },
      });

      await Document.findByIdAndUpdate(document._id, {
        ocrStatus: "completed",
        ocrConfidence: "97%",
        status: "completed",
      });
    }, 3000);
  }, 800);

  res.status(201).json({
    success: true,
    message: `Document "${trimmedFilename}" uploaded successfully`,
    data: document,
  });
});

// ─── GET /api/documents ───────────────────────────────────────────────────────
export const getAllDocuments = asyncHandler(async (req, res) => {
  const { status, uploadedBy } = req.query;
  const filter = { isDeleted: false };

  if (status) filter.status = status;
  if (uploadedBy) filter.uploadedBy = { $regex: uploadedBy, $options: "i" };

  const documents = await Document.find(filter).sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: documents });
});

// ─── GET /api/documents/:id ───────────────────────────────────────────────────
export const getDocumentById = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);

  if (!document || document.isDeleted) {
    res.status(404);
    throw new Error("Document not found");
  }

  res.status(200).json({ success: true, data: document });
});

// ─── PUT /api/documents/:id ───────────────────────────────────────────────────
export const updateDocument = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);

  if (!document || document.isDeleted) {
    res.status(404);
    throw new Error("Document not found");
  }

  const { filename, fileType, size } = req.body;
  const updatedFields = [];

  if (typeof filename === "string" && filename.trim()) {
    document.filename = filename.trim();
    updatedFields.push("filename");
  }
  if (fileType) {
    document.fileType = fileType;
    updatedFields.push("fileType");
  }
  if (size !== undefined && size !== null) {
    document.size = size;
    updatedFields.push("size");
  }

  const updated = await document.save();

  activityLogger.log({
    user: req.user.name,
    action: "DOCUMENT_UPDATE",
    targetObject: updated.filename,
    metadata: { documentId: updated._id, updatedFields },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: "Document updated successfully",
    data: updated,
  });
});

// ─── DELETE /api/documents/:id ────────────────────────────────────────────────
export const deleteDocument = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);

  if (!document || document.isDeleted) {
    res.status(404);
    throw new Error("Document not found");
  }

  document.isDeleted = true;
  await document.save();

  activityLogger.log({
    user: req.user.name,
    action: "DOCUMENT_DELETE",
    targetObject: document.filename,
    metadata: {
      documentId: document._id,
      reason: req.body.reason || "User initiated",
    },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: `Document "${document.filename}" deleted successfully`,
  });
});

// ─── PUT /api/documents/:id/approve ──────────────────────────────────────────
export const approveDocument = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);

  if (!document || document.isDeleted) {
    res.status(404);
    throw new Error("Document not found");
  }

  const { status } = req.body; // "approved" or "rejected"
  const validStatuses = ["approved", "rejected"];

  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error("Status must be 'approved' or 'rejected'");
  }

  document.status = status;
  const updated = await document.save();

  activityLogger.log({
    user: req.user.name,
    action: "APPROVAL_ACTION",
    targetObject: document.filename,
    metadata: { documentId: document._id, status },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: `Document "${document.filename}" ${status}`,
    data: updated,
  });
});

// ─── PUT /api/documents/:id/status ───────────────────────────────────────────
export const changeStatus = asyncHandler(async (req, res) => {
  const document = await Document.findById(req.params.id);

  if (!document || document.isDeleted) {
    res.status(404);
    throw new Error("Document not found");
  }

  const { status } = req.body;
  const validStatuses = [
    "pending",
    "processing",
    "completed",
    "approved",
    "rejected",
  ];

  if (!status || !validStatuses.includes(status)) {
    res.status(400);
    throw new Error(`Status must be one of: ${validStatuses.join(", ")}`);
  }

  const prevStatus = document.status;
  document.status = status;
  const updated = await document.save();

  activityLogger.log({
    user: req.user.name,
    action: "STATUS_CHANGE",
    targetObject: document.filename,
    metadata: { documentId: document._id, from: prevStatus, to: status },
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: `Status changed from "${prevStatus}" to "${status}"`,
    data: updated,
  });
});
