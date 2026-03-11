import React from "react";

const Pagination = ({ page, totalPages, total, setPage }) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeTotal = Math.max(1, Number(totalPages) || 1);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
      <button
        type="button"
        disabled={safePage <= 1}
        onClick={() => setPage(safePage - 1)}
        className="btn-secondary text-sm py-2 px-3 disabled:opacity-50"
        aria-label="Previous page"
      >
        Previous
      </button>
      <span className="text-sm text-slate-600 px-2">
        Page <strong>{safePage}</strong> of <strong>{safeTotal}</strong>
        {total != null && (
          <span className="text-slate-400 ml-1">({total} total)</span>
        )}
      </span>
      <button
        type="button"
        disabled={safePage >= safeTotal}
        onClick={() => setPage(safePage + 1)}
        className="btn-secondary text-sm py-2 px-3 disabled:opacity-50"
        aria-label="Next page"
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;
