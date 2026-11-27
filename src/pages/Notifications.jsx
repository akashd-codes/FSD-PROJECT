
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api.js";

import {
  getNotificationPreferences,
  saveNotificationPreferences,
  unlockNotificationAudio,
  playNotificationSound,
  requestDesktopNotificationPermission,
  triggerNotificationAlert,
} from "../utils/notificationAlerts.js";

import {
  LayoutDashboard,
  Code2,
  Bug,
  BookOpen,
  Zap,
  FolderOpen,
  History,
  Settings,
  Bell,
  Search,
  FlaskConical,
  Menu,
  X,
  Command,
  LogOut,
  CheckCheck,
  Check,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Clock,
  RefreshCw,
  Volume2,
  VolumeX,
  Monitor,
  MonitorOff,
  ShieldCheck,
} from "lucide-react";

// ==========================================
// SIDEBAR MENU
// ==========================================

const menuItems = [
  { label: "Overview", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Code Generator", icon: Code2, path: "/code-generator" },
  { label: "Debug Assistant", icon: Bug, path: "/debug-assistant" },
  { label: "Code Explainer", icon: BookOpen, path: "/code-explainer" },
  { label: "Code Optimizer", icon: Zap, path: "/code-optimizer" },
  { label: "Code Review", icon: Search, path: "/code-review" },
  { label: "My Projects", icon: FolderOpen, path: "/projects" },
  { label: "History", icon: History, path: "/history" },
  { label: "Notifications", icon: Bell, path: "/notifications" },
  {
    label: "Test Case Generator",
    icon: FlaskConical,
    path: "/test-case-generator",
  },
];

// ==========================================
// NOTIFICATION ICONS
// ==========================================

const notificationIcons = {
  code_generated: Code2,
  bug_fixed: Bug,
  code_explained: BookOpen,
  code_optimized: Zap,
  code_reviewed: Search,
  system: Bell,
};

const notificationLabels = {
  code_generated: "Code Generation",
  bug_fixed: "Debug Assistant",
  code_explained: "Code Explainer",
  code_optimized: "Code Optimizer",
  code_reviewed: "Code Review",
  system: "System",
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

const formatRelativeDate = (dateValue) => {
  if (!dateValue) return "Recently";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 1000)
  );

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  return date.toLocaleDateString();
};

// ==========================================
// SIDEBAR COMPONENT
// ==========================================

function Sidebar({ open, setOpen }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("codepilot_token");
    sessionStorage.removeItem("codepilot_token");
    localStorage.removeItem("codepilot_user");
    sessionStorage.removeItem("codepilot_user");

    navigate("/login");
  };

  return (
    <>
      {open && (
        <button
          aria-label="Close sidebar"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/[0.07] bg-[#0D0F13] transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* BRAND */}

        <div className="flex h-20 items-center justify-between border-b border-white/[0.07] px-6">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#245BFF]">
              <Command size={21} className="text-white" />
            </div>

            <span className="text-xl font-bold tracking-tight">
              code<span className="text-[#245BFF]">pilot</span>
            </span>
          </button>

          <button
            onClick={() => setOpen(false)}
            className="text-gray-400 hover:text-white lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        {/* NAVIGATION */}

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
            Workspace
          </p>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = item.path === "/notifications";

              return (
                <button
                  key={item.label}
                  onClick={() => {
                    setOpen(false);
                    navigate(item.path);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                    active
                      ? "bg-[#245BFF]/15 font-semibold text-white"
                      : "text-gray-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <Icon
                    size={18}
                    className={active ? "text-[#245BFF]" : ""}
                  />

                  {item.label}

                  {active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#B6FF39]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* SIDEBAR BOTTOM */}

        <div className="mt-auto p-4">
          <button
            onClick={() => navigate("/settings")}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-400 hover:bg-white/[0.04] hover:text-white"
          >
            <Settings size={18} />
            Settings
          </button>

          <button
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-400 hover:bg-white/[0.04] hover:text-white"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}

// ==========================================
// TOGGLE COMPONENT
// ==========================================

function PreferenceToggle({
  enabled,
  onClick,
  label,
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={onClick}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        enabled ? "bg-[#245BFF]" : "bg-gray-700"
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${
          enabled ? "left-6" : "left-1"
        }`}
      />
    </button>
  );
}

// ==========================================
// MAIN NOTIFICATIONS PAGE
// ==========================================

export default function Notifications() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ==========================================
  // NOTIFICATION DATA
  // ==========================================

  const [notifications, setNotifications] = useState([]);

  const [globalStats, setGlobalStats] = useState({
    totalNotifications: 0,
    unreadCount: 0,
    readCount: 0,
  });

  // ==========================================
  // PAGINATION
  // ==========================================

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [filteredTotal, setFilteredTotal] = useState(0);

  const limit = 10;

  // ==========================================
  // SEARCH AND FILTERS
  // ==========================================

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  // ==========================================
  // LOADING AND ERROR
  // ==========================================

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const requestSequence = useRef(0);

  // ==========================================
  // NOTIFICATION PREFERENCES
  // ==========================================

  const [alertPreferences, setAlertPreferences] = useState(() =>
    getNotificationPreferences()
  );

  const [desktopPermission, setDesktopPermission] = useState(() => {
    if (
      typeof window !== "undefined" &&
      "Notification" in window
    ) {
      return window.Notification.permission;
    }

    return "unsupported";
  });

  const [preferenceMessage, setPreferenceMessage] = useState("");

  // Tracks notification IDs to detect newly created records.
  // null means the initial notification baseline is not loaded.
  const knownNotificationIds = useRef(null);

  // ==========================================
  // DEBOUNCE SEARCH
  // ==========================================

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [search]);

  // ==========================================
  // LOAD NOTIFICATIONS FROM MONGODB
  // ==========================================

  const loadNotifications = useCallback(
    async (silent = false) => {
      const currentRequest = ++requestSequence.current;

      try {
        if (!silent) {
          setLoading(true);
        }

        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
          search: debouncedSearch,
          status: activeFilter,
          type: typeFilter,
        });

        const data = await apiRequest(
          `/api/notifications?${params.toString()}`
        );

        if (currentRequest !== requestSequence.current) {
          return;
        }

        if (!data.success) {
          throw new Error("Unable to fetch notifications.");
        }

        setNotifications(
          Array.isArray(data.notifications)
            ? data.notifications
            : []
        );

        setGlobalStats({
          totalNotifications:
            Number(data.stats?.totalNotifications) || 0,
          unreadCount:
            Number(data.stats?.unreadCount) || 0,
          readCount:
            Number(data.stats?.readCount) || 0,
        });

        setFilteredTotal(
          Number(data.pagination?.totalNotifications) || 0
        );

        setTotalPages(
          Number(data.pagination?.totalPages) || 0
        );
      } catch (err) {
        if (currentRequest === requestSequence.current) {
          setError(
            err.message || "Unable to load notifications."
          );
        }
      } finally {
        if (currentRequest === requestSequence.current) {
          setLoading(false);
        }
      }
    },
    [page, debouncedSearch, activeFilter, typeFilter]
  );

  // ==========================================
  // AUTOMATIC NEW NOTIFICATION DETECTION
  // ==========================================

  const checkForNewNotifications = useCallback(async () => {
    try {
      // Fetch the latest notifications independently of page filters.
      const data = await apiRequest(
        "/api/notifications?page=1&limit=50"
      );

      const latestNotifications = Array.isArray(data.notifications)
        ? data.notifications
        : [];

      const latestIds = new Set(
        latestNotifications.map((item) => item._id)
      );

      // First successful request establishes the baseline.
      // Existing notifications should not trigger alerts.
      if (knownNotificationIds.current === null) {
        knownNotificationIds.current = latestIds;
        return;
      }

      const newNotifications = latestNotifications
        .filter(
          (item) =>
            !knownNotificationIds.current.has(item._id) &&
            !item.isRead
        )
        .reverse();

      // Update the baseline before sending alerts.
      knownNotificationIds.current = latestIds;

      if (newNotifications.length > 0) {
        newNotifications.forEach((notification) => {
          triggerNotificationAlert(notification);
        });

        // Refresh the currently selected page and filters.
        await loadNotifications(true);
      }
    } catch (err) {
      console.error(
        "Automatic notification check failed:",
        err
      );
    }
  }, [loadNotifications]);

  // ==========================================
  // INITIAL LOAD + AUTOMATIC REFRESH
  // ==========================================

  useEffect(() => {
    loadNotifications();

    // Establish the baseline so old notifications
    // do not produce alerts on the first load.
    checkForNewNotifications();

    const intervalId = window.setInterval(() => {
      checkForNewNotifications();
    }, 30000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [loadNotifications, checkForNewNotifications]);

  // ==========================================
  // ENABLE / DISABLE SOUND ALERTS
  // ==========================================

  const handleSoundToggle = async () => {
    setPreferenceMessage("");

    if (alertPreferences.soundEnabled) {
      const updated = saveNotificationPreferences({
        ...alertPreferences,
        soundEnabled: false,
      });

      setAlertPreferences(updated);
      setPreferenceMessage("Sound alerts disabled.");
      return;
    }

    // Audio must be unlocked by a user interaction.
    const audioEnabled = await unlockNotificationAudio();

    if (!audioEnabled) {
      setPreferenceMessage(
        "Your browser could not enable audio. Check browser audio settings."
      );
      return;
    }

    const updated = saveNotificationPreferences({
      ...alertPreferences,
      soundEnabled: true,
    });

    setAlertPreferences(updated);

    playNotificationSound();

    setPreferenceMessage("Sound alerts enabled.");
  };

  // ==========================================
  // ENABLE / DISABLE DESKTOP ALERTS
  // ==========================================

  const handleDesktopToggle = async () => {
    setPreferenceMessage("");

    if (alertPreferences.desktopEnabled) {
      const updated = saveNotificationPreferences({
        ...alertPreferences,
        desktopEnabled: false,
      });

      setAlertPreferences(updated);
      setPreferenceMessage("Desktop alerts disabled.");
      return;
    }

    const result =
      await requestDesktopNotificationPermission();

    setDesktopPermission(result.permission);

    if (!result.success) {
      setPreferenceMessage(result.message);
      return;
    }

    const updated = saveNotificationPreferences({
      ...alertPreferences,
      desktopEnabled: true,
    });

    setAlertPreferences(updated);

    setPreferenceMessage("Desktop alerts enabled.");
  };

  // ==========================================
  // MARK ONE NOTIFICATION AS READ
  // ==========================================

  const handleMarkRead = async (notification) => {
    if (notification.isRead) {
      return true;
    }

    try {
      await apiRequest(
        `/api/notifications/${notification._id}/read`,
        {
          method: "PATCH",
        }
      );

      await loadNotifications(true);

      setError("");
      return true;
    } catch (err) {
      setError(
        err.message || "Unable to mark notification as read."
      );

      return false;
    }
  };

  // ==========================================
  // MARK ALL NOTIFICATIONS AS READ
  // ==========================================

  const handleMarkAllRead = async () => {
    if (
      globalStats.unreadCount === 0 ||
      actionLoading
    ) {
      return;
    }

    try {
      setActionLoading(true);

      await apiRequest("/api/notifications/read-all", {
        method: "PATCH",
      });

      await loadNotifications(true);

      setError("");
    } catch (err) {
      setError(
        err.message || "Unable to mark all as read."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ==========================================
  // DELETE ONE NOTIFICATION
  // ==========================================

  const handleDelete = async (notification) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmed || actionLoading) {
      return;
    }

    try {
      setActionLoading(true);

      await apiRequest(
        `/api/notifications/${notification._id}`,
        {
          method: "DELETE",
        }
      );

      if (notifications.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await loadNotifications(true);
      }

      // Do not let deleted records appear as new later.
      if (knownNotificationIds.current) {
        knownNotificationIds.current.delete(notification._id);
      }

      setError("");
    } catch (err) {
      setError(
        err.message || "Unable to delete notification."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ==========================================
  // DELETE ALL NOTIFICATIONS
  // ==========================================

  const handleClearAll = async () => {
    if (
      globalStats.totalNotifications === 0 ||
      actionLoading
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete all your notifications? This cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(true);

      await apiRequest("/api/notifications/clear", {
        method: "DELETE",
      });

      setNotifications([]);

      setGlobalStats({
        totalNotifications: 0,
        unreadCount: 0,
        readCount: 0,
      });

      setFilteredTotal(0);
      setTotalPages(0);
      setPage(1);

      setSearch("");
      setDebouncedSearch("");
      setActiveFilter("All");
      setTypeFilter("All");

      knownNotificationIds.current = new Set();

      setError("");
    } catch (err) {
      setError(
        err.message || "Unable to clear notifications."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ==========================================
  // OPEN NOTIFICATION
  // ==========================================

  const handleOpenNotification = async (notification) => {
    const updated = await handleMarkRead(notification);

    if (!updated) {
      return;
    }

    const destination = notification.link;

    if (
      typeof destination === "string" &&
      destination.startsWith("/") &&
      !destination.startsWith("//")
    ) {
      navigate(destination);
    }
  };

  // ==========================================
  // CLEAR FILTERS
  // ==========================================

  const handleClearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setActiveFilter("All");
    setTypeFilter("All");
    setPage(1);
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    activeFilter !== "All" ||
    typeFilter !== "All";

  // ==========================================
  // STATISTICS
  // ==========================================

  const statistics = [
    {
      title: "Total Notifications",
      value: globalStats.totalNotifications,
      note: "All your notifications",
      icon: Bell,
      color: "text-[#245BFF]",
      bg: "bg-[#245BFF]/10",
    },
    {
      title: "Unread",
      value: globalStats.unreadCount,
      note: "Notifications waiting for you",
      icon: Inbox,
      color: "text-orange-400",
      bg: "bg-orange-400/10",
    },
    {
      title: "Read",
      value: globalStats.readCount,
      note: "Notifications already read",
      icon: Check,
      color: "text-[#B6FF39]",
      bg: "bg-[#B6FF39]/10",
    },
  ];

  // ==========================================
  // RENDER PAGE
  // ==========================================

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F5F5F5]">

      <Sidebar
        open={sidebarOpen}
        setOpen={setSidebarOpen}
      />

      <div className="min-h-screen lg:pl-64">

        {/* HEADER */}

        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/[0.07] bg-[#08090B]/90 px-5 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-400 hover:text-white lg:hidden"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="text-xs text-gray-500">
                Workspace /
              </p>

              <h2 className="text-sm font-semibold">
                Notifications
              </h2>
            </div>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-gray-400 transition hover:bg-white/[0.05] hover:text-white"
          >
            Back to dashboard
          </button>
        </header>

        {/* MAIN CONTENT */}

        <main className="mx-auto max-w-[1400px] p-5 md:p-8">

          {/* PAGE TITLE */}

          <section className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm text-[#B6FF39]">
                <Bell size={16} />
                Your workspace updates
              </div>

              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                Notifications
                <span className="text-[#245BFF]">.</span>
              </h1>

              <p className="mt-2 text-sm text-gray-400">
                Keep track of your coding activities and updates.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => loadNotifications()}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-gray-300 transition hover:bg-white/[0.05] disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <button
                onClick={handleMarkAllRead}
                disabled={
                  globalStats.unreadCount === 0 ||
                  actionLoading
                }
                className="flex items-center gap-2 rounded-xl bg-[#245BFF] px-4 py-3 text-xs font-semibold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCheck size={15} />
                Mark all as read
              </button>
            </div>
          </section>

          {/* ====================================== */}
          {/* NOTIFICATION ALERT PREFERENCES */}
          {/* ====================================== */}

          <section className="mb-8 rounded-2xl border border-white/[0.07] bg-[#101216] p-5 md:p-6">
            <div className="mb-5">
              <h2 className="font-bold">
                Notification preferences
              </h2>

              <p className="mt-1 text-xs leading-5 text-gray-500">
                Choose how CodePilot alerts you about new updates.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              {/* SOUND ALERTS */}

              <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#08090B] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#245BFF]/10">
                    {alertPreferences.soundEnabled ? (
                      <Volume2
                        size={20}
                        className="text-[#245BFF]"
                      />
                    ) : (
                      <VolumeX
                        size={20}
                        className="text-gray-500"
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold">
                      Sound alerts
                    </h3>

                    <p className="mt-1 text-[11px] leading-5 text-gray-500">
                      Play a sound when a new notification arrives.
                    </p>
                  </div>
                </div>

                <PreferenceToggle
                  enabled={alertPreferences.soundEnabled}
                  onClick={handleSoundToggle}
                  label="Sound alerts"
                />
              </div>

              {/* DESKTOP ALERTS */}

              <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#08090B] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#B6FF39]/10">
                    {alertPreferences.desktopEnabled ? (
                      <Monitor
                        size={20}
                        className="text-[#B6FF39]"
                      />
                    ) : (
                      <MonitorOff
                        size={20}
                        className="text-gray-500"
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold">
                      Desktop alerts
                    </h3>

                    <p className="mt-1 text-[11px] leading-5 text-gray-500">
                      Show notifications outside the CodePilot tab.
                    </p>
                  </div>
                </div>

                <PreferenceToggle
                  enabled={alertPreferences.desktopEnabled}
                  onClick={handleDesktopToggle}
                  label="Desktop alerts"
                />
              </div>
            </div>

            {/* PERMISSION STATUS */}

            <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
              <ShieldCheck
                size={14}
                className={
                  desktopPermission === "granted"
                    ? "text-[#B6FF39]"
                    : "text-gray-500"
                }
              />

              <span>
                Browser permission:{" "}
                {desktopPermission === "granted"
                  ? "Granted"
                  : desktopPermission === "denied"
                    ? "Blocked in browser settings"
                    : desktopPermission === "unsupported"
                      ? "Not supported"
                      : "Not yet granted"}
              </span>
            </div>

            {preferenceMessage && (
              <p
                role="status"
                className="mt-3 text-xs text-[#B6FF39]"
              >
                {preferenceMessage}
              </p>
            )}
          </section>

          {/* GLOBAL STATISTICS */}

          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {statistics.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-white/[0.07] bg-[#101216] p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">
                      {stat.title}
                    </p>

                    <div className={`rounded-xl p-2.5 ${stat.bg}`}>
                      <Icon size={19} className={stat.color} />
                    </div>
                  </div>

                  <h3 className="mt-4 text-3xl font-bold">
                    {stat.value}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {stat.note}
                  </p>
                </div>
              );
            })}
          </section>

          {/* NOTIFICATION LIST PANEL */}

          <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101216]">

            {/* PANEL HEADER */}

            <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] p-5 md:flex-row md:items-center">
              <div>
                <h2 className="font-bold">
                  All notifications
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Search and filter your complete notification history.
                </p>
              </div>

              <button
                onClick={handleClearAll}
                disabled={
                  globalStats.totalNotifications === 0 ||
                  actionLoading
                }
                className="flex items-center gap-2 text-xs font-semibold text-red-400 transition hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={15} />
                Clear all notifications
              </button>
            </div>

            {/* SEARCH AND FILTERS */}

            <div className="flex flex-col gap-4 border-b border-white/[0.07] p-5">

              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

                {/* DATABASE SEARCH */}

                <div className="relative w-full lg:max-w-sm">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search all notifications..."
                    className="w-full rounded-xl border border-white/10 bg-[#08090B] py-3 pl-9 pr-4 text-xs text-white outline-none transition focus:border-[#245BFF]"
                  />

                  {search && (
                    <button
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* STATUS FILTER */}

                <div className="flex flex-wrap items-center gap-2">
                  {["All", "Unread", "Read"].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => {
                        setActiveFilter(filter);
                        setPage(1);
                      }}
                      className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                        activeFilter === filter
                          ? "bg-[#245BFF] text-white"
                          : "border border-white/10 text-gray-400 hover:bg-white/[0.05] hover:text-white"
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* TOOL FILTER */}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">
                    Filter by tool:
                  </span>

                  <select
                    value={typeFilter}
                    onChange={(event) => {
                      setTypeFilter(event.target.value);
                      setPage(1);
                    }}
                    className="rounded-lg border border-white/10 bg-[#08090B] px-3 py-2 text-xs text-gray-300 outline-none focus:border-[#245BFF]"
                  >
                    <option value="All">All tools</option>
                    <option value="code_generated">Code Generator</option>
                    <option value="bug_fixed">Debug Assistant</option>
                    <option value="code_explained">Code Explainer</option>
                    <option value="code_optimized">Code Optimizer</option>
                    <option value="code_reviewed">Code Review</option>
                    <option value="system">System</option>
                  </select>
                </div>

                {(search.trim() ||
                  activeFilter !== "All" ||
                  typeFilter !== "All") && (
                  <button
                    onClick={() => {
                      setSearch("");
                      setDebouncedSearch("");
                      setActiveFilter("All");
                      setTypeFilter("All");
                      setPage(1);
                    }}
                    className="text-xs font-semibold text-[#245BFF] hover:text-blue-400"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>

            {/* ERROR MESSAGE */}

            {error && (
              <div
                role="alert"
                className="mx-5 mt-5 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-xs text-red-400"
              >
                {error}
              </div>
            )}

            {/* RESULTS COUNT */}

            {!loading && (
              <div className="border-b border-white/[0.05] px-5 py-3">
                <p className="text-[11px] text-gray-500">
                  Showing {notifications.length} of {filteredTotal} matching notifications
                  {debouncedSearch
                    ? ` for "${debouncedSearch}"`
                    : ""}
                </p>
              </div>
            )}

            {/* NOTIFICATION LIST */}

            <div className="divide-y divide-white/[0.06]">

              {loading && (
                <div className="p-10 text-center text-sm text-gray-500">
                  Loading notifications...
                </div>
              )}

              {!loading &&
                !error &&
                notifications.length === 0 && (
                  <div className="flex flex-col items-center px-5 py-16 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04]">
                      <Inbox
                        size={30}
                        className="text-gray-500"
                      />
                    </div>

                    <h3 className="mt-5 text-lg font-semibold">
                      {(search.trim() ||
                        activeFilter !== "All" ||
                        typeFilter !== "All")
                        ? "No matching notifications"
                        : "No notifications yet"}
                    </h3>

                    <p className="mt-2 max-w-sm text-xs leading-5 text-gray-500">
                      {(search.trim() ||
                        activeFilter !== "All" ||
                        typeFilter !== "All")
                        ? "Try changing your search or filters."
                        : "Your coding tool updates will appear here when you start using CodePilot."}
                    </p>
                  </div>
                )}

              {!loading &&
                notifications.map((notification) => {
                  const Icon =
                    notificationIcons[notification.type] || Bell;

                  return (
                    <div
                      key={notification._id}
                      className={`flex flex-col gap-4 p-5 transition hover:bg-white/[0.02] sm:flex-row sm:items-start ${
                        notification.isRead
                          ? ""
                          : "bg-[#245BFF]/[0.035]"
                      }`}
                    >
                      {/* ICON */}

                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                          notification.isRead
                            ? "bg-white/[0.05]"
                            : "bg-[#245BFF]/15"
                        }`}
                      >
                        <Icon
                          size={21}
                          className={
                            notification.isRead
                              ? "text-gray-400"
                              : "text-[#245BFF]"
                          }
                        />
                      </div>

                      {/* DETAILS */}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-white">
                            {notification.title}
                          </h3>

                          {!notification.isRead && (
                            <span className="rounded-full bg-[#245BFF]/15 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-blue-400">
                              New
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-xs leading-6 text-gray-400">
                          {notification.message}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-gray-500">
                          <span className="flex items-center gap-1.5">
                            <Clock size={12} />
                            {formatRelativeDate(notification.createdAt)}
                          </span>

                          <span>·</span>

                          <span>
                            {notificationLabels[notification.type] ||
                              "Notification"}
                          </span>

                          <span>·</span>

                          <span>
                            {formatDate(notification.createdAt)}
                          </span>
                        </div>
                      </div>

                      {/* ACTION BUTTONS */}

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          onClick={() =>
                            handleOpenNotification(notification)
                          }
                          className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-semibold text-gray-300 transition hover:bg-white/[0.06] hover:text-white"
                        >
                          Open
                        </button>

                        {!notification.isRead && (
                          <button
                            title="Mark as read"
                            aria-label="Mark as read"
                            onClick={() => handleMarkRead(notification)}
                            className="rounded-lg border border-[#B6FF39]/20 p-2 text-[#B6FF39] transition hover:bg-[#B6FF39]/10"
                          >
                            <Check size={15} />
                          </button>
                        )}

                        <button
                          title="Delete notification"
                          aria-label="Delete notification"
                          disabled={actionLoading}
                          onClick={() => handleDelete(notification)}
                          className="rounded-lg border border-red-500/20 p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-40"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* PAGINATION */}

            {!loading && filteredTotal > 0 && (
              <div className="flex flex-col justify-between gap-4 border-t border-white/[0.07] p-5 sm:flex-row sm:items-center">
                <p className="text-xs text-gray-500">
                  Page {page} of {Math.max(totalPages, 1)}
                  {" · "}
                  {filteredTotal} matching notifications
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setPage((previous) => Math.max(1, previous - 1))
                    }
                    disabled={page <= 1 || loading}
                    className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-400 transition hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft size={15} />
                    Previous
                  </button>

                  <span className="rounded-lg bg-[#245BFF]/15 px-3 py-2 text-xs font-bold text-[#245BFF]">
                    {page}
                  </span>

                  <button
                    onClick={() =>
                      setPage((previous) =>
                        Math.min(totalPages, previous + 1)
                      )
                    }
                    disabled={page >= totalPages || loading}
                    className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-400 transition hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Next
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* FOOTER */}

          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-white/[0.07] pt-5 text-[11px] text-gray-600 sm:flex-row">
            <p>© 2026 CodePilot. Built for developers.</p>
            <p>Notifications Center</p>
          </footer>

        </main>
      </div>
    </div>
  );
}
