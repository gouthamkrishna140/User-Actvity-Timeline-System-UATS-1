import React from "react";
import TimelineItem from "./TimelineItem";

const Timeline = ({ activities = [] }) => {
  if (!Array.isArray(activities) || activities.length === 0) {
    return null;
  }

  return (
    <div className="relative">
      <div
        className="absolute left-4 top-4 bottom-4 w-0.5 bg-slate-200 rounded-full"
        aria-hidden
      />
      <div className="space-y-0">
        {activities.map((activity) => {
          const id = activity?._id ?? activity?.id ?? Math.random().toString(36).slice(2);
          return (
            <TimelineItem key={id} activity={activity} />
          );
        })}
      </div>
    </div>
  );
};

export default Timeline;
