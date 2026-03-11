import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: [true, "Filename is required"],
      trim: true,
    },
    fileType: {
      type: String,
      enum: ["pdf", "jpg", "jpeg", "png", "docx", "xlsx"],
      default: "pdf",
    },
    size: {
      type: String,
      default: "unknown",
    },
    uploadedBy: {
      type: String,
      required: [true, "Uploader name is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "approved", "rejected"],
      default: "pending",
    },
    ocrStatus: {
      type: String,
      enum: ["not_started", "processing", "completed", "failed"],
      default: "not_started",
    },
    ocrConfidence: {
      type: String,
      default: null,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

documentSchema.index({ uploadedBy: 1 });
documentSchema.index({ status: 1 });
documentSchema.index({ createdAt: -1 });

const Document = mongoose.model("Document", documentSchema);

export default Document;