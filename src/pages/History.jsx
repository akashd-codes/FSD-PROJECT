import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api.js";

import {
  ArrowLeft,
  Code2,
  Search,
  Clock3,
  Trash2,
  Download,
  Filter,
  Bug,
  BookOpen,
  Zap,
  ShieldCheck,
  History as HistoryIcon,
  FileCode2,
  Activity,
  RefreshCw,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
  FolderKanban,
  Copy,
  Eye,
} from "lucide-react";
import "../styles/ivory-theme.css";

// ==========================================
// CONFIGURATION
// ==========================================

const ITEMS_PER_PAGE = 10;

const activityTypes = {
  code_generated: {
    label: "Code Generation",
    icon: Code2,
    color: "text-sky-700 bg-sky-400/10",
  },
  bug_fixed: {
    label: "Debugging",
    icon: Bug,
    color: "text-green-700 bg-lime-400/15",
  },
  code_explained: {
    label: "Code Explanation",
    icon: BookOpen,
    color: "text-purple-700 bg-purple-400/10",
  },
  code_optimized: {
    label: "Code Optimization",
    icon: Zap,
    color: "text-orange-700 bg-orange-400/10",
  },
  code_reviewed: {
    label: "Code Review",
    icon: ShieldCheck,
    color: "text-cyan-700 bg-cyan-400/10",
  },
};

// ==========================================
// DATE FORMATTERS
// ==========================================

const formatDate = (dateValue) => {
  if (!dateValue) return "Recently";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatFullDate = (dateValue) => {
  if (!dateValue) return "Not available";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

// ==========================================
// HISTORY COMPONENT
// ==========================================

function History() {
  const navigate = useNavigate();

  // ACTIVITY DATA
  const [activities, setActivities] = useState([]);

  // FILTERS
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");

  // PAGINATION
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalActivities: 0,
    limit: ITEMS_PER_PAGE,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  // STATISTICS
  const [activityStats, setActivityStats] = useState({
    codeGenerated: 0,
    bugsFixed: 0,
    codeExplained: 0,
    codeOptimized: 0,
    codeReviewed: 0,
  });

  // UI STATES
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // ACTIVITY DETAILS MODAL
  const [selectedActivity, setSelectedActivity] = useState(null);

  // ==========================================
  // LOAD ACTIVITIES WITH SERVER PAGINATION
  // ==========================================

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: String(ITEMS_PER_PAGE),
        search: search.trim(),
        action: filter,
        date: dateFilter,
      });

      const data = await apiRequest(
        `/api/activities?${params.toString()}`
      );

      if (!data.success) {
        throw new Error("Unable to load activity history.");
      }

      setActivities(
        Array.isArray(data.activities) ? data.activities : []
      );

      if (data.pagination) {
        setPagination(data.pagination);

        if (
          data.pagination.totalPages > 0 &&
          page > data.pagination.totalPages
        ) {
          setPage(data.pagination.totalPages);
        }
      }
    } catch (err) {
      setError(err.message || "Unable to load history.");
      setActivities([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, filter, dateFilter]);

  // ==========================================
  // LOAD ACTIVITY STATISTICS
  // ==========================================

  const loadActivityStats = useCallback(async () => {
    try {
      const data = await apiRequest("/api/activities/stats");

      if (data.success && data.stats) {
        setActivityStats(data.stats);
      }
    } catch (err) {
      console.error("Unable to load activity statistics:", err);
    }
  }, []);

  // ==========================================
  // EFFECTS
  // ==========================================

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadHistory();
    }, search.trim() ? 350 : 0);

    return () => clearTimeout(timeout);
  }, [loadHistory, refreshKey]);

  useEffect(() => {
    loadActivityStats();
  }, [loadActivityStats, refreshKey]);

  // CLOSE MODAL WITH ESCAPE KEY
  useEffect(() => {
    if (!selectedActivity) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedActivity(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedActivity]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const toolsUsed = useMemo(() => {
    return Object.values(activityStats).filter(
      (count) => count > 0
    ).length;
  }, [activityStats]);

  // ==========================================
  // PAGE NUMBER GENERATION
  // ==========================================

  const pageNumbers = useMemo(() => {
    const totalPages = pagination.totalPages;
    const pages = [];

    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);

    for (let number = start; number <= end; number++) {
      pages.push(number);
    }

    return pages;
  }, [page, pagination.totalPages]);

  // ==========================================
  // FILTER HANDLERS
  // ==========================================

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleToolFilterChange = (value) => {
    setFilter(value);
    setPage(1);
  };

  const handleDateFilterChange = (value) => {
    setDateFilter(value);
    setPage(1);
  };

  // ==========================================
  // REFRESH
  // ==========================================

  const refreshHistory = () => {
    setRefreshKey((previous) => previous + 1);
  };

  // ==========================================
  // OPEN ACTIVITY DETAILS
  // ==========================================

  const openActivityDetails = (activity) => {
    setSelectedActivity(activity);
  };

  const closeActivityDetails = () => {
    setSelectedActivity(null);
  };

  // ==========================================
  // COPY ACTIVITY ID
  // ==========================================

  const copyActivityId = async (id) => {
    try {
      await navigator.clipboard.writeText(id);
      setSuccessMessage("Activity ID copied successfully.");
    } catch (err) {
      setError("Unable to copy activity ID.");
    }
  };

  // ==========================================
  // DELETE ONE ACTIVITY
  // ==========================================

  const deleteActivity = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this activity?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(id);
      setError("");
      setSuccessMessage("");

      await apiRequest(`/api/activities/${id}`, {
        method: "DELETE",
      });

      // Close modal if the deleted activity is open.
      if (selectedActivity?._id === id) {
        setSelectedActivity(null);
      }

      setSuccessMessage("Activity deleted successfully.");

      if (activities.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        refreshHistory();
      }
    } catch (err) {
      setError(err.message || "Unable to delete activity.");
    } finally {
      setActionLoading("");
    }
  };

  // ==========================================
  // CLEAR ALL HISTORY
  // ==========================================

  const clearHistory = async () => {
    if (pagination.totalActivities === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to permanently delete your entire activity history?"
    );

    if (!confirmed) return;

    try {
      setActionLoading("clear");
      setError("");
      setSuccessMessage("");

      await apiRequest("/api/activities/clear", {
        method: "DELETE",
      });

      setActivities([]);
      setPage(1);
      setSelectedActivity(null);

      setPagination({
        currentPage: 1,
        totalPages: 0,
        totalActivities: 0,
        limit: ITEMS_PER_PAGE,
        hasNextPage: false,
        hasPreviousPage: false,
      });

      setSuccessMessage("Your activity history has been cleared.");

      await loadActivityStats();
    } catch (err) {
      setError(err.message || "Unable to clear history.");
    } finally {
      setActionLoading("");
    }
  };

  // ==========================================
  // EXPORT ALL MATCHING ACTIVITIES
  // ==========================================

  const downloadHistory = async () => {
    if (pagination.totalActivities === 0) return;

    try {
      setActionLoading("export");
      setError("");
      setSuccessMessage("");

      const exportLimit = 50;

      const firstParams = new URLSearchParams({
        page: "1",
        limit: String(exportLimit),
        search: search.trim(),
        action: filter,
        date: dateFilter,
      });

      const firstData = await apiRequest(
        `/api/activities?${firstParams.toString()}`
      );

      if (!firstData.success) {
        throw new Error("Unable to export history.");
      }

      const allActivities = [
        ...(firstData.activities || []),
      ];

      const totalPages = firstData.pagination?.totalPages || 0;

      for (
        let currentPage = 2;
        currentPage <= totalPages;
        currentPage++
      ) {
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(exportLimit),
          search: search.trim(),
          action: filter,
          date: dateFilter,
        });

        const data = await apiRequest(
          `/api/activities?${params.toString()}`
        );

        if (!data.success) {
          throw new Error("Unable to export all activities.");
        }

        allActivities.push(...(data.activities || []));
      }

      if (allActivities.length === 0) {
        throw new Error("No activities available to export.");
      }

      const report = [
        "CODEPILOT - ACTIVITY HISTORY",
        `Generated: ${new Date().toLocaleString()}`,
        `Date Filter: ${dateFilter}`,
        `Tool Filter: ${filter}`,
        `Search: ${search || "None"}`,
        `Total Activities: ${allActivities.length}`,
        "",
        ...allActivities.map((item, index) => {
          const type =
            activityTypes[item.action]?.label || item.action;

          return [
            `${index + 1}. ${item.title}`,
            `Type: ${type}`,
            `Date: ${formatDate(item.createdAt)}`,
            `Description: ${item.description || "No description"}`,
            `Project: ${item.project?.name || "No project"}`,
            `Activity ID: ${item._id}`,
            "----------------------------------------",
          ].join("\n");
        }),
      ].join("\n\n");

      const blob = new Blob([report], {
        type: "text/plain;charset=utf-8",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "codepilot-history.txt";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setSuccessMessage(
        `${allActivities.length} activities exported successfully.`
      );
    } catch (err) {
      setError(err.message || "Unable to export history.");
    } finally {
      setActionLoading("");
    }
  };

  // ==========================================
  // PAGINATION HANDLERS
  // ==========================================

  const goToPage = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) {
      return;
    }

    setPage(newPage);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================
  // PAGINATION INFORMATION
  // ==========================================

  const firstItem =
    pagination.totalActivities === 0
      ? 0
      : (page - 1) * ITEMS_PER_PAGE + 1;

  const lastItem = Math.min(
    page * ITEMS_PER_PAGE,
    pagination.totalActivities
  );

  // ==========================================
  // SELECTED ACTIVITY CONFIGURATION
  // ==========================================

  const selectedConfig = selectedActivity
    ? activityTypes[selectedActivity.action] || {
        label: selectedActivity.action || "Activity",
        icon: FileCode2,
        color: "text-[#6B5F45] bg-[#C9A227]/[0.08]",
      }
    : null;

  const SelectedIcon = selectedConfig?.icon;

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="gt-page gt-app-theme min-h-screen text-[#241C0C]">

      {/* HEADER */}

      <header className="flex items-center justify-between border-b border-[#C9A227]/25 px-5 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="rounded-lg border border-[#C9A227]/25 p-2 text-[#6B5F45] hover:text-[#8A6508]"
          >
            <ArrowLeft size={19} />
          </Link>

          <div className="flex items-center gap-2">
            <div className="rounded-lg gt-gold text-[#2A1E05] p-2">
              <Code2 size={20} />
            </div>

            <span className="text-xl font-bold">codepilot</span>
          </div>
        </div>

        <Link
          to="/dashboard"
          className="text-sm text-[#6B5F45] hover:text-[#8A6508]"
        >
          Dashboard
        </Link>
      </header>

      {/* MAIN */}

      <main className="mx-auto max-w-7xl px-5 py-8 md:px-8">

        {/* TITLE */}

        <section className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm text-[#8A6508]">
            <HistoryIcon size={16} />
            Activity Center
          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            Activity History
          </h1>

          <p className="mt-3 text-sm text-[#6B5F45]">
            View and manage your previous coding activities.
          </p>
        </section>

        {/* STATISTICS */}

        <section className="gt-stagger mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#6B5F45]">
                Total Activities
              </p>

              <Activity className="text-[#8A6508]" size={20} />
            </div>

            <h2 className="mt-3 text-3xl font-bold">
              {loading ? "—" : pagination.totalActivities}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#6B5F45]">
                Tools Used
              </p>

              <Code2 className="text-[#8A6508]" size={20} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-[#8A6508]">
              {loading ? "—" : toolsUsed}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#6B5F45]">
                Matching Activities
              </p>

              <Search className="text-[#B8860B]" size={20} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-[#B8860B]">
              {loading ? "—" : pagination.totalActivities}
            </h2>
          </div>

        </section>

        {/* SEARCH AND FILTER */}

        <section className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">

          {/* SEARCH */}

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A6C4C]"
            />

            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search activity..."
              className="w-full rounded-xl border border-[#C9A227]/25 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#C9A227]"
            />
          </div>

          {/* TOOL FILTER */}

          <div className="gt-field flex items-center gap-2 rounded-xl border border-[#C9A227]/25 bg-white px-3">
            <Filter size={17} className="text-[#7A6C4C]" />

            <select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-transparent py-3 text-sm text-[#4A3F28] outline-none"
            >
              <option value="All">All Activities</option>

              {Object.entries(activityTypes).map(([key, value]) => (
                <option key={key} value={key}>
                  {value.label}
                </option>
              ))}
            </select>
          </div>

          {/* DATE FILTER */}

          <div className="gt-field flex items-center gap-2 rounded-xl border border-[#C9A227]/25 bg-white px-3">
            <CalendarDays size={17} className="text-[#8A6508]" />

            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-transparent py-3 text-sm text-[#4A3F28] outline-none"
            >
              <option value="All">All Time</option>
              <option value="Today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>
          </div>

        </section>

        {/* STATUS MESSAGES */}

        {successMessage && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-green-600/25 bg-green-50 p-3 text-sm text-green-700"
          >
            {successMessage}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-700"
          >
            {error}

            <button
              onClick={refreshHistory}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* ACTIVITY LIST */}

        <section className="overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white">

          {/* SECTION HEADER */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A227]/25 p-5">

            <div>
              <h2 className="font-semibold">
                Recent Activities
              </h2>

              <p className="mt-1 text-xs text-[#7A6C4C]">
                Showing {firstItem}-{lastItem} of{" "}
                {pagination.totalActivities} activities
              </p>
            </div>

            <div className="flex flex-wrap gap-2">

              {/* REFRESH */}

              <button
                onClick={refreshHistory}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#4A3F28] hover:bg-[#C9A227]/[0.08] disabled:opacity-40"
              >
                <RefreshCw
                  size={15}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>

              {/* EXPORT */}

              <button
                onClick={downloadHistory}
                disabled={
                  pagination.totalActivities === 0 ||
                  loading ||
                  actionLoading === "export"
                }
                className="flex items-center gap-2 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#4A3F28] hover:bg-[#C9A227]/[0.08] disabled:opacity-40"
              >
                <Download size={15} />

                {actionLoading === "export" ? "Exporting..." : "Export"}
              </button>

              {/* CLEAR ALL */}

              <button
                onClick={clearHistory}
                disabled={
                  pagination.totalActivities === 0 ||
                  actionLoading === "clear"
                }
                className="flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-700 hover:bg-red-500/10 disabled:opacity-40"
              >
                <Trash2 size={15} />

                {actionLoading === "clear" ? "Clearing..." : "Clear all"}
              </button>

            </div>
          </div>

          {/* ACTIVITY CONTENT */}

          <div className="gt-stagger divide-y divide-[#C9A227]/25">

            {/* LOADING */}

            {loading && (
              <div className="py-16 text-center">
                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-[#C9A227]/25 border-t-[#C9A227]" />

                <p className="mt-4 text-sm text-[#7A6C4C]">
                  Loading your activity history...
                </p>
              </div>
            )}

            {/* ACTIVITY ITEMS */}

            {!loading &&
              !error &&
              activities.map((activity) => {
                const config =
                  activityTypes[activity.action] || {
                    label: activity.action || "Activity",
                    icon: FileCode2,
                    color: "text-[#6B5F45] bg-[#C9A227]/[0.08]",
                  };

                const Icon = config.icon;

                return (
                  <div
                    key={activity._id}
                    className="flex flex-col gap-4 p-5 transition hover:bg-[#C9A227]/[0.08] sm:flex-row sm:items-center sm:justify-between"
                  >
                    {/* ACTIVITY INFORMATION */}

                    <button
                      type="button"
                      onClick={() => openActivityDetails(activity)}
                      className="flex min-w-0 flex-1 items-start gap-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] rounded-xl"
                    >
                      <div className={`rounded-xl p-3 ${config.color}`}>
                        <Icon size={20} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold">
                          {activity.title}
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-[#7A6C4C]">
                          {activity.description || "No description available."}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#C9A227]/[0.08] px-3 py-1 text-xs text-[#6B5F45]">
                            {config.label}
                          </span>

                          {activity.project?.name && (
                            <span className="rounded-full bg-[#C9A227]/[0.08] px-3 py-1 text-xs text-[#6B5F45]">
                              {activity.project.name}
                            </span>
                          )}

                          <span className="flex items-center gap-1 text-xs text-[#8A6508]">
                            <Eye size={13} />
                            View details
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* DATE AND DELETE */}

                    <div className="flex items-center justify-between gap-4 sm:justify-end">

                      <span className="flex items-center gap-2 whitespace-nowrap text-xs text-[#7A6C4C]">
                        <Clock3 size={14} />
                        {formatDate(activity.createdAt)}
                      </span>

                      <button
                        onClick={() => deleteActivity(activity._id)}
                        disabled={
                          actionLoading === activity._id ||
                          actionLoading === "export"
                        }
                        title="Delete activity"
                        className="rounded-lg p-2 text-[#7A6C4C] hover:bg-red-500/10 hover:text-red-800 disabled:opacity-40"
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>
                  </div>
                );
              })}

            {/* EMPTY STATE */}

            {!loading &&
              !error &&
              activities.length === 0 && (
                <div className="py-16 text-center">
                  <FileCode2
                    size={35}
                    className="gt-bob mx-auto mb-4 text-[#7A6C4C]"
                  />

                  <h3 className="font-semibold">
                    No activities found
                  </h3>

                  <p className="mt-2 text-sm text-[#7A6C4C]">
                    Try another search or filter, or start using a coding tool.
                  </p>
                </div>
              )}

          </div>

          {/* PAGINATION */}

          {!loading && !error && pagination.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#C9A227]/25 p-5">

              <p className="text-xs text-[#7A6C4C]">
                Page {page} of {pagination.totalPages}
              </p>

              <div className="flex flex-wrap items-center gap-2">

                {/* PREVIOUS */}

                <button
                  onClick={() => goToPage(page - 1)}
                  disabled={!pagination.hasPreviousPage}
                  className="flex items-center gap-1 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#4A3F28] hover:bg-[#C9A227]/[0.08] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                {/* FIRST PAGE */}

                {pageNumbers.length > 0 && pageNumbers[0] > 1 && (
                  <>
                    <button
                      onClick={() => goToPage(1)}
                      className="rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#4A3F28] hover:bg-[#C9A227]/[0.08]"
                    >
                      1
                    </button>

                    {pageNumbers[0] > 2 && (
                      <span className="px-1 text-[#7A6C4C]">
                        ...
                      </span>
                    )}
                  </>
                )}

                {/* PAGE NUMBERS */}

                {pageNumbers.map((number) => (
                  <button
                    key={number}
                    onClick={() => goToPage(number)}
                    aria-current={page === number ? "page" : undefined}
                    className={`rounded-lg border px-3 py-2 text-xs transition ${
                      page === number
                        ? "border-[#C9A227] gt-gold text-[#2A1E05]"
                        : "border-[#C9A227]/25 text-[#4A3F28] hover:bg-[#C9A227]/[0.08]"
                    }`}
                  >
                    {number}
                  </button>
                ))}

                {/* LAST PAGE */}

                {pageNumbers.length > 0 &&
                  pageNumbers[pageNumbers.length - 1] <
                    pagination.totalPages && (
                    <>
                      {pageNumbers[pageNumbers.length - 1] <
                        pagination.totalPages - 1 && (
                        <span className="px-1 text-[#7A6C4C]">
                          ...
                        </span>
                      )}

                      <button
                        onClick={() => goToPage(pagination.totalPages)}
                        className="rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#4A3F28] hover:bg-[#C9A227]/[0.08]"
                      >
                        {pagination.totalPages}
                      </button>
                    </>
                  )}

                {/* NEXT */}

                <button
                  onClick={() => goToPage(page + 1)}
                  disabled={!pagination.hasNextPage}
                  className="flex items-center gap-1 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#4A3F28] hover:bg-[#C9A227]/[0.08] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                  <ChevronRight size={15} />
                </button>

              </div>
            </div>
          )}

        </section>

        {/* FOOTER */}

        <footer className="mt-10 border-t border-[#C9A227]/25 pt-5 text-center text-xs text-[#8C7D5A]">
          © 2026 CodePilot. Built for developers.
        </footer>

      </main>

      {/* ======================================
          ACTIVITY DETAILS MODAL
      ====================================== */}

      {selectedActivity && selectedConfig && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3A2E14]/45 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeActivityDetails();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-modal-title"
            className="gt-pop max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#C9A227]/25 bg-white shadow-2xl shadow-[#8A6508]/10"
          >

            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#C9A227]/25 bg-white p-5">
              <div className="flex items-center gap-3">
                <div className={`rounded-xl p-3 ${selectedConfig.color}`}>
                  {SelectedIcon && <SelectedIcon size={21} />}
                </div>

                <div>
                  <h2
                    id="activity-modal-title"
                    className="text-lg font-bold"
                  >
                    Activity Details
                  </h2>

                  <p className="mt-1 text-xs text-[#7A6C4C]">
                    Complete activity information
                  </p>
                </div>
              </div>

              <button
                onClick={closeActivityDetails}
                aria-label="Close activity details"
                className="rounded-lg border border-[#C9A227]/25 p-2 text-[#6B5F45] transition hover:bg-[#C9A227]/[0.08] hover:text-[#8A6508]"
              >
                <X size={19} />
              </button>
            </div>

            {/* MODAL BODY */}

            <div className="space-y-6 p-5 md:p-6">

              {/* ACTIVITY TITLE */}

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#7A6C4C]">
                  Activity Title
                </p>

                <h3 className="text-xl font-bold text-[#241C0C]">
                  {selectedActivity.title || "Untitled activity"}
                </h3>

                <span className={`mt-3 inline-flex rounded-full px-3 py-1.5 text-xs ${selectedConfig.color}`}>
                  {selectedConfig.label}
                </span>
              </div>

              <div className="h-px bg-[#C9A227]/[0.08]" />

              {/* DESCRIPTION */}

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <FileCode2 size={17} className="text-[#8A6508]" />

                  <h3 className="text-sm font-semibold text-[#4A3F28]">
                    Description
                  </h3>
                </div>

                <div className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4">
                  <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#6B5F45]">
                    {selectedActivity.description ||
                      "No description was saved for this activity."}
                  </p>
                </div>
              </div>

              {selectedActivity.action === "code_explained" &&
                selectedActivity.details?.explanation && (
                  <div className="rounded-xl border border-purple-400/30 bg-purple-400/[0.04] p-4">
                    <h3 className="text-sm font-semibold text-purple-800">
                      Saved code explanation
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#6B5F45]">
                      {selectedActivity.details.explanation.summary}
                    </p>
                    <p className="mt-2 text-xs text-[#7A6C4C]">
                      {selectedActivity.details.language} ·{" "}
                      {selectedActivity.details.level}
                    </p>
                    <button
                      onClick={() => {
                        const activity = selectedActivity;
                        closeActivityDetails();
                        navigate("/code-explainer", {
                          state: {
                            savedExplanation: activity.details,
                            projectId: activity.project?._id || "",
                          },
                        });
                      }}
                      className="mt-4 rounded-lg border border-purple-400/20 px-4 py-2 text-xs text-purple-800 hover:bg-purple-400/10"
                    >
                      Reopen explanation
                    </button>
                  </div>
                )}

              {/* ACTIVITY INFORMATION */}

              <div>
                <h3 className="mb-4 text-sm font-semibold text-[#4A3F28]">
                  Activity Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  {/* TOOL */}

                  <div className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4">
                    <div className="mb-2 flex items-center gap-2 text-[#7A6C4C]">
                      <Code2 size={15} />
                      <span className="text-xs">Tool Used</span>
                    </div>

                    <p className="text-sm font-medium text-[#241C0C]">
                      {selectedConfig.label}
                    </p>
                  </div>

                  {/* DATE */}

                  <div className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4">
                    <div className="mb-2 flex items-center gap-2 text-[#7A6C4C]">
                      <CalendarDays size={15} />
                      <span className="text-xs">Date and Time</span>
                    </div>

                    <p className="text-sm font-medium leading-6 text-[#241C0C]">
                      {formatFullDate(selectedActivity.createdAt)}
                    </p>
                  </div>

                  {/* PROJECT */}

                  <div className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4 sm:col-span-2">
                    <div className="mb-2 flex items-center gap-2 text-[#7A6C4C]">
                      <FolderKanban size={15} />
                      <span className="text-xs">Associated Project</span>
                    </div>

                    <p className="text-sm font-medium text-[#241C0C]">
                      {selectedActivity.project?.name || "No project associated"}
                    </p>
                  </div>

                  {/* ACTIVITY ID */}

                  <div className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4 sm:col-span-2">
                    <div className="mb-2 flex items-center gap-2 text-[#7A6C4C]">
                      <FileCode2 size={15} />
                      <span className="text-xs">Activity ID</span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <p className="break-all font-mono text-xs text-[#6B5F45]">
                        {selectedActivity._id}
                      </p>

                      <button
                        onClick={() => copyActivityId(selectedActivity._id)}
                        title="Copy Activity ID"
                        className="shrink-0 rounded-lg border border-[#C9A227]/25 p-2 text-[#6B5F45] transition hover:bg-[#C9A227]/[0.08] hover:text-[#8A6508]"
                      >
                        <Copy size={15} />
                      </button>
                    </div>
                  </div>

                </div>
              </div>

              {/* MODAL FOOTER */}

              <div className="flex flex-col-reverse gap-3 border-t border-[#C9A227]/25 pt-5 sm:flex-row sm:items-center sm:justify-between">

                <button
                  onClick={() => deleteActivity(selectedActivity._id)}
                  disabled={actionLoading === selectedActivity._id}
                  className="flex items-center justify-center gap-2 rounded-xl border border-red-500/20 px-4 py-3 text-sm text-red-700 transition hover:bg-red-500/10 disabled:opacity-40"
                >
                  <Trash2 size={16} />
                  Delete Activity
                </button>

                <button
                  onClick={closeActivityDetails}
                  className="rounded-xl gt-gold text-[#2A1E05] px-5 py-3 text-sm font-semibold transition"
                >
                  Close Details
                </button>

              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default History;