import React from "react";
import { format, formatDistanceToNow } from "date-fns";
import {
  FaFileAlt,
  FaUpload,
  FaEdit,
  FaTrash,
  FaCog,
  FaCheckCircle,
  FaThumbsUp,
  FaSync,
} from "react-icons/fa";

const ACTION_ICONS = {
  DOCUMENT_UPLOAD: FaUpload,
  DOCUMENT_UPDATE: FaEdit,
  DOCUMENT_DELETE: FaTrash,
  OCR_PROCESSING: FaCog,
  OCR_COMPLETED: FaCheckCircle,
  APPROVAL_ACTION: FaThumbsUp,
  CONTENT_UPDATE: FaEdit,
  STATUS_CHANGE: FaSync,
};

const ACTION_COLORS = {
  DOCUMENT_UPLOAD: "bg-emerald-500",
  DOCUMENT_UPDATE: "bg-amber-500",
  DOCUMENT_DELETE: "bg-red-500",
  OCR_PROCESSING: "bg-blue-500",
  OCR_COMPLETED: "bg-emerald-600",
  APPROVAL_ACTION: "bg-green-600",
  CONTENT_UPDATE: "bg-amber-500",
  STATUS_CHANGE: "bg-slate-500",
};

const TimelineItem = ({ activity }) => {
  if (!activity || typeof activity !== "object") return null;

  const timestamp = activity.timestamp;
  const user = activity.user ?? "System";
  const actionLabel = activity.actionLabel ?? "";
  const targetObject = activity.targetObject ?? "";
  const action = activity.action;

  let timeStr = "";
  let relativeStr = "";
  if (timestamp) {
    try {
      const d = new Date(timestamp);
      if (!Number.isNaN(d.getTime())) {
        timeStr = format(d, "h:mm a");
        relativeStr = formatDistanceToNow(d, { addSuffix: true });
      }
    } catch {
      timeStr = "—";
    }
  } else {
    timeStr = "—";
  }

  const IconComponent = (action && ACTION_ICONS[action]) || FaFileAlt;
  const iconBg = (action && ACTION_COLORS[action]) || "bg-indigo-500";

  return (
    <div className="relative pl-8 pb-8 last:pb-0">
      <span
        className={`absolute left-0 flex h-8 w-8 items-center justify-center rounded-full text-white ${iconBg}`}
        aria-hidden
      >
        <IconComponent className="h-3.5 w-3.5" />
      </span>
      <div className="card border-slate-200/80 hover:border-slate-300/80 transition-colors">
        <div className="p-4">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-semibold text-slate-800">{timeStr}</span>
            {relativeStr && (
              <span className="text-xs text-slate-400">{relativeStr}</span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            <span className="font-medium text-slate-800">{user}</span>
            {actionLabel ? ` — ${actionLabel}` : ""}
            {targetObject && (
              <>
                {" "}
                <span className="font-medium text-slate-800">{targetObject}</span>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TimelineItem;
