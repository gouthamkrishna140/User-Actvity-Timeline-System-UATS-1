import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: String,
      required: [true, "User is required"],
      trim: true,
    },
    action: {
      type: String,
      required: [true, "Action is required"],
      enum: [
        "DOCUMENT_UPLOAD",
        "DOCUMENT_UPDATE",
        "DOCUMENT_DELETE",
        "OCR_PROCESSING",
        "OCR_COMPLETED",
        "APPROVAL_ACTION",
        "CONTENT_UPDATE",
        "STATUS_CHANGE",
      ],
    },
    actionLabel: {
      type: String,
      required: true,
    },
    targetObject: {
      type: String,
      required: [true, "Target object is required"],
      trim: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    userAgent: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

activitySchema.index({ timestamp: -1 });
activitySchema.index({ user: 1, timestamp: -1 });
activitySchema.index({ action: 1, timestamp: -1 });
activitySchema.index({ timestamp: -1, user: 1, action: 1 });

const Activity = mongoose.model("Activity", activitySchema);

export default Activity;
