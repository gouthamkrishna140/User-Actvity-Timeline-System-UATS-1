import asyncHandler from "express-async-handler";
import Activity from "../models/ActivityModel.js";

// ─── GET /api/activities ──────────────────────────────────────────────────────
export const getActivities = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 15,
    user,
    action,
    startDate,
    endDate,
    search,
  } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 15));
  const skip = (pageNum - 1) * limitNum;

  const filter = {};

  if (user?.trim()) filter.user = { $regex: user.trim(), $options: "i" };
  if (action?.trim()) filter.action = action.trim();

  if (startDate || endDate) {
    const from = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;
    const hasFrom = from && !Number.isNaN(from.getTime());
    const hasEnd = end && !Number.isNaN(end.getTime());
    if (hasFrom || hasEnd) {
      filter.timestamp = {};
      if (hasFrom) filter.timestamp.$gte = from;
      if (hasEnd) {
        const endOfDay = new Date(end);
        endOfDay.setHours(23, 59, 59, 999);
        filter.timestamp.$lte = endOfDay;
      }
    }
  }

  if (search?.trim()) {
    filter.$or = [
      { user: { $regex: search.trim(), $options: "i" } },
      { targetObject: { $regex: search.trim(), $options: "i" } },
      { actionLabel: { $regex: search.trim(), $options: "i" } },
    ];
  }

  const [activities, total] = await Promise.all([
    Activity.find(filter)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Activity.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limitNum);

  res.status(200).json({
    success: true,
    data: {
      activities,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    },
  });
});

// ─── GET /api/activities/stats ────────────────────────────────────────────────
export const getActivityStats = asyncHandler(async (req, res) => {
  const [actionCounts, userCounts, recentCount, totalActivities] =
    await Promise.all([
      Activity.aggregate([
        { $group: { _id: "$action", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Activity.aggregate([
        { $group: { _id: "$user", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Activity.countDocuments({
        timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      }),
      Activity.countDocuments(),
    ]);

  res.status(200).json({
    success: true,
    data: {
      totalActivities,
      last24Hours: recentCount,
      byAction: actionCounts,
      topUsers: userCounts,
    },
  });
});

// ─── GET /api/activities/users ────────────────────────────────────────────────
export const getUsers = asyncHandler(async (req, res) => {
  const users = await Activity.distinct("user");
  const list = Array.isArray(users) ? users.filter(Boolean).sort() : [];
  res.status(200).json({ success: true, data: list });
});

// ─── POST /api/activities ─────────────────────────────────────────────────────
export const createActivity = asyncHandler(async (req, res) => {
  const user = typeof req.body.user === "string" ? req.body.user.trim() : "";
  const action = typeof req.body.action === "string" ? req.body.action.trim() : "";
  const targetObject = typeof req.body.targetObject === "string" ? req.body.targetObject.trim() : "";
  const metadata = req.body.metadata && typeof req.body.metadata === "object" ? req.body.metadata : {};

  if (!user || !action || !targetObject) {
    res.status(400);
    throw new Error("user, action, and targetObject are required");
  }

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

  const activity = await Activity.create({
    user,
    action,
    actionLabel: ACTION_LABELS[action] || action,
    targetObject,
    metadata,
    timestamp: new Date(),
    ipAddress: req.ip,
    userAgent: req.headers["user-agent"],
  });

  res.status(201).json({ success: true, data: activity });
});

// ─── DELETE /api/activities/:id ───────────────────────────────────────────────
export const deleteActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findById(req.params.id);

  if (!activity) {
    res.status(404);
    throw new Error("Activity not found");
  }

  await activity.deleteOne();
  res.status(200).json({ success: true, message: "Activity deleted" });
});
