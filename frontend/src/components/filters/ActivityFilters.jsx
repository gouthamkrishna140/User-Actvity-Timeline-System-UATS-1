import React from "react";

const ACTION_TYPES = [
  { value: "", label: "All types" },
  { value: "DOCUMENT_UPLOAD", label: "Document upload" },
  { value: "DOCUMENT_UPDATE", label: "Document update" },
  { value: "DOCUMENT_DELETE", label: "Document deletion" },
  { value: "OCR_PROCESSING", label: "OCR processing started" },
  { value: "OCR_COMPLETED", label: "OCR completed" },
  { value: "APPROVAL_ACTION", label: "Approval action" },
  { value: "CONTENT_UPDATE", label: "Content update" },
  { value: "STATUS_CHANGE", label: "Status change" },
];

const ActivityFilters = ({
  users = [],
  filters,
  handleFilterChange,
  onClearFilters,
  hasActiveFilters,
}) => {
  return (
    <div className="card p-5 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <span className="text-sm font-medium text-slate-700">Filters</span>
        {hasActiveFilters && onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-sm text-indigo-600 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-1">
          <label htmlFor="filter-search" className="sr-only">
            Search
          </label>
          <input
            id="filter-search"
            type="text"
            placeholder="Search…"
            className="input-base"
            value={filters.search ?? ""}
            onChange={(e) => handleFilterChange("search", e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="filter-user" className="sr-only">
            User
          </label>
          <select
            id="filter-user"
            className="input-base"
            value={filters.user ?? ""}
            onChange={(e) => handleFilterChange("user", e.target.value)}
          >
            <option value="">All users</option>
            {users.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-action" className="sr-only">
            Action type
          </label>
          <select
            id="filter-action"
            className="input-base"
            value={filters.action ?? ""}
            onChange={(e) => handleFilterChange("action", e.target.value)}
          >
            {ACTION_TYPES.map(({ value, label }) => (
              <option key={value || "all"} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-start" className="sr-only">
            Start date
          </label>
          <input
            id="filter-start"
            type="date"
            className="input-base"
            value={filters.startDate ?? ""}
            onChange={(e) => handleFilterChange("startDate", e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="filter-end" className="sr-only">
            End date
          </label>
          <input
            id="filter-end"
            type="date"
            className="input-base"
            value={filters.endDate ?? ""}
            onChange={(e) => handleFilterChange("endDate", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

export default ActivityFilters;
