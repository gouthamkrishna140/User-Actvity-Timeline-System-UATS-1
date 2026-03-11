import React, { useEffect, useState, useCallback } from "react";
import Timeline from "../components/timeline/TimeLine";
import ActivityFilters from "../components/filters/ActivityFilters";
import Pagination from "../components/pagination/Pagination";
import {
  fetchActivities,
  fetchActivityUsers,
} from "../services/activityService";

const INITIAL_FILTERS = {
  search: "",
  user: "",
  action: "",
  startDate: "",
  endDate: "",
};

const Dashboard = () => {
  const [activities, setActivities] = useState([]);
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchActivities({
        page,
        ...filters,
      });
      setActivities(res?.activities ?? []);
      setPagination(res?.pagination || {});
    } catch (err) {
      setActivities([]);
      setPagination({});
      setError(
        err.response?.data?.message || err.message || "Failed to load activities."
      );
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  useEffect(() => {
    let mounted = true;
    const loadUsers = async () => {
      try {
        const data = await fetchActivityUsers();
        if (mounted) setUsers(Array.isArray(data) ? data : []);
      } catch {
        if (mounted) setUsers([]);
      }
    };
    loadUsers();
    return () => { mounted = false; };
  }, []);

  const handleFilterChange = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const hasActiveFilters = Object.entries(filters).some(
    ([k, v]) => v && String(v).trim() !== ""
  );

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  const totalCount = pagination.total ?? 0;
  const totalPages = Math.max(1, pagination.totalPages ?? 1);
  const currentPage = pagination.page ?? 1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-800">
          Activity Timeline
        </h1>
        {totalCount > 0 && (
          <span className="text-sm text-slate-500">
            {totalCount} {totalCount === 1 ? "activity" : "activities"}
          </span>
        )}
      </div>

      <ActivityFilters
        users={users}
        filters={filters}
        handleFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {error && (
        <div
          className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
          role="alert"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4 py-8" aria-label="Loading">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 rounded-xl bg-slate-200/60 animate-pulse"
            />
          ))}
        </div>
      ) : activities.length > 0 ? (
        <Timeline activities={activities} />
      ) : (
        <div className="card py-12 px-6 text-center">
          <p className="text-slate-500 mb-2">
            {hasActiveFilters
              ? "No activities match your filters."
              : "No activities yet."}
          </p>
          <p className="text-sm text-slate-400">
            {hasActiveFilters
              ? "Try clearing filters or upload documents to see events."
              : "Upload a document from the Documents page to generate activity."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="btn-secondary mt-4"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {!loading && activities.length > 0 && totalPages > 1 && (
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          total={totalCount}
          setPage={setPage}
        />
      )}
    </div>
  );
};

export default Dashboard;
