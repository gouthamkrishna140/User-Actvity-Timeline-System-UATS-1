import Activity from "../models/ActivityModel.js";

const ACTION_LABELS = {
  DOCUMENT_UPLOAD: "Uploaded document",
  DOCUMENT_UPDATE: "Updated document fields",
  DOCUMENT_DELETE: "Deleted document",
  OCR_PROCESSING: "OCR processing started for",
  OCR_COMPLETED: "OCR processing completed for",
  APPROVAL_ACTION: "Approved document",
  CONTENT_UPDATE: "Updated content of",
  STATUS_CHANGE: "Changed status of",
};

class ActivityLogger {
  constructor() {
    this.queue = [];
    this.processing = false;
    setInterval(() => this._flush(), 500);
  }

  /** Non-blocking enqueue */
  log({ user, action, targetObject, metadata = {}, ipAddress, userAgent }) {
    this.queue.push({
      user: user || "System",
      action,
      actionLabel: ACTION_LABELS[action] || action,
      targetObject,
      metadata,
      timestamp: new Date(),
      ipAddress: ipAddress || null,
      userAgent: userAgent || null,
    });
  }

  /** Batch flush to MongoDB */
  async _flush() {
    if (this.processing || this.queue.length === 0) return;
    this.processing = true;
    const batch = this.queue.splice(0, this.queue.length);
    try {
      await Activity.insertMany(batch, { ordered: false });
    } catch (err) {
      console.error("[ActivityLogger] Flush error:", err.message);
      this.queue.unshift(...batch);
    } finally {
      this.processing = false;
    }
  }

  /** Awaitable — for critical events */
  async logImmediate({
    user,
    action,
    targetObject,
    metadata = {},
    ipAddress,
    userAgent,
  }) {
    return await Activity.create({
      user: user || "System",
      action,
      actionLabel: ACTION_LABELS[action] || action,
      targetObject,
      metadata,
      timestamp: new Date(),
      ipAddress: ipAddress || null,
      userAgent: userAgent || null,
    });
  }
}

const activityLogger = new ActivityLogger();
export default activityLogger;
