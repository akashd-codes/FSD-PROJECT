import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api.js";

import {
  getNotificationPreferences,
  unlockNotificationAudio,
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
  Plus,
  Menu,
  X,
  ArrowUpRight,
  Sparkles,
  Activity,
  ChevronRight,
  LogOut,
  Command,
  CheckCheck,
  Terminal,
  Clock,
  RefreshCw,
  GitBranch,
  ChevronDown,
} from "lucide-react";

// ==========================================
// NAVIGATION CONFIGURATION
// ==========================================

const menuGroups = [
  {
    label: "Work",
    items: [
      { label: "Overview", icon: LayoutDashboard, path: "/dashboard" },
      { label: "Code Workspace", icon: Code2, path: "/workspace" },
      { label: "My Projects", icon: FolderOpen, path: "/projects" },
    ],
  },
  {
    label: "AI tools",
    items: [
      { label: "Code Generator", icon: Code2, path: "/code-generator" },
      { label: "Debug Assistant", icon: Bug, path: "/debug-assistant" },
      { label: "Code Explainer", icon: BookOpen, path: "/code-explainer" },
      { label: "Code Optimizer", icon: Zap, path: "/code-optimizer" },
      { label: "Code Review", icon: Search, path: "/code-review" },
      {
        label: "Test Case Generator",
        icon: FlaskConical,
        path: "/test-case-generator",
      },
      {
        label: "Workflow Visualizer",
        icon: GitBranch,
        path: "/workflow-visualizer",
      },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "History", icon: History, path: "/history" },
      { label: "Notifications", icon: Bell, path: "/notifications" },
      { label: "Settings", icon: Settings, path: "/settings" },
    ],
  },
];

const menuItems = menuGroups.flatMap((group) => group.items);

// ==========================================
// QUICK ACTIONS CONFIGURATION
// ==========================================

const quickActions = [
  {
    kicker: "01 // GEN",
    title: "Code Generator",
    description: "Turn ideas into production-ready structured code.",
    icon: Code2,
    accent: "blue",
    path: "/code-generator",
  },
  {
    kicker: "02 // DBG",
    title: "Debug Assistant",
    description: "Diagnose stack traces, locate syntax bugs, and auto-patch.",
    icon: Bug,
    accent: "lime",
    path: "/debug-assistant",
  },
  {
    kicker: "03 // EXP",
    title: "Code Explainer",
    description: "Deep dive into complex logic and unfamiliar architectures.",
    icon: BookOpen,
    accent: "steel",
    path: "/code-explainer",
  },
  {
    kicker: "04 // OPT",
    title: "Code Optimizer",
    description: "Profile bottlenecks and refactor for lower latency.",
    icon: Zap,
    accent: "blue",
    path: "/code-optimizer",
  },
  {
    kicker: "05 // REV",
    title: "Code Review",
    description: "Automate security vulnerability scans and quality audits.",
    icon: Search,
    accent: "lime",
    path: "/code-review",
  },
  {
    kicker: "06 // IDE",
    title: "Code Workspace",
    description: "Execute code and test scripts across five languages.",
    icon: Terminal,
    accent: "steel",
    path: "/workspace",
  },
  {
    kicker: "07 // FLOW",
    title: "Workflow Visualizer",
    description: "Understand any topic through a clear visual workflow.",
    icon: GitBranch,
    accent: "blue",
    path: "/workflow-visualizer",
  },
];

const accentStyles = {
  blue: {
    icon: "text-[#CDF22B]",
    tile: "bg-[#08090B] border border-[#08090B]",
    line: "bg-[#08090B]",
    hoverBorder: "hover:border-[#08090B]/60",
    badge: "text-[#08090B] bg-[#08090B]/10 border border-[#08090B]/20",
  },
  lime: {
    icon: "text-[#CDF22B]",
    tile: "bg-[#08090B] border border-[#08090B]",
    line: "bg-[#CDF22B]",
    hoverBorder: "hover:border-[#08090B]/60",
    badge: "text-[#08090B] bg-[#08090B]/10 border border-[#08090B]/20",
  },
  steel: {
    icon: "text-[#CDF22B]",
    tile: "bg-[#08090B] border border-[#08090B]",
    line: "bg-[#08090B]/40",
    hoverBorder: "hover:border-[#08090B]/60",
    badge: "text-[#08090B] bg-[#08090B]/10 border border-[#08090B]/20",
  },
};

// ==========================================
// NOTIFICATION & ACTIVITY ICON MAPS
// ==========================================

const notificationIcons = {
  code_generated: Code2,
  bug_fixed: Bug,
  code_explained: BookOpen,
  code_optimized: Zap,
  code_reviewed: Search,
  system: Bell,
};

const activityIcons = {
  code_generated: Code2,
  bug_fixed: Bug,
  code_explained: BookOpen,
  code_optimized: Zap,
  code_reviewed: Search,
};

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

const formatUpdatedAt = (dateValue) => {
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
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days}d ago`;
  }

  return date.toLocaleDateString();
};

const getLanguageColor = (language) => {
  const normalized = (language || "").toLowerCase().trim();
  if (normalized.includes("javascript") || normalized === "js") return "bg-[#08090B]";
  if (normalized.includes("typescript") || normalized === "ts") return "bg-[#08090B]";
  if (normalized.includes("python") || normalized === "py") return "bg-[#08090B]";
  if (normalized.includes("html")) return "bg-[#08090B]";
  if (normalized.includes("css")) return "bg-[#08090B]";
  if (normalized.includes("java")) return "bg-[#08090B]";
  if (normalized.includes("c++") || normalized.includes("cpp")) return "bg-[#08090B]";
  if (normalized.includes("c")) return "bg-[#08090B]";
  if (normalized.includes("go")) return "bg-[#08090B]";
  if (normalized.includes("rust")) return "bg-[#08090B]";
  return "bg-[#08090B]";
};

// ==========================================
// THEME STYLES & ANIMATIONS (ivory, black, lime)
// ==========================================

function ThemeStyles() {
  return (
    <style>{`
      .dg-gold { background-color: #CDF22B; background-image: linear-gradient(110deg,transparent,rgba(250,248,243,.55) 30%,transparent 55%,rgba(250,248,243,.25) 75%,transparent); background-size: 250% auto; animation: dg-pan 4s linear infinite; }
      .dg-gold-text { background: linear-gradient(90deg,#FAF8F3,#FAF8F3,#CDF22B,#FAF8F3,#FAF8F3); background-size: 200% auto; -webkit-background-clip: text; background-clip: text; color: transparent; animation: dg-pan 5s linear infinite; }
      .dg-in { animation: dg-in .7s cubic-bezier(.2,.8,.2,1) backwards; }
      .dg-stagger > * { animation: dg-in .6s cubic-bezier(.2,.8,.2,1) backwards; }
      .dg-stagger > :nth-child(2) { animation-delay: .08s; }
      .dg-stagger > :nth-child(3) { animation-delay: .16s; }
      .dg-stagger > :nth-child(4) { animation-delay: .24s; }
      .dg-stagger > :nth-child(5) { animation-delay: .32s; }
      .dg-stagger > :nth-child(n+6) { animation-delay: .4s; }
      .dg-lift { box-shadow: 0 8px 24px rgba(8,9,11,.07); transition: translate .25s, box-shadow .25s, border-color .25s; }
      .dg-lift:hover { translate: 0 -6px; box-shadow: 0 18px 36px rgba(8,9,11,.18); }
      .dg-shine { position: relative; overflow: hidden; }
      .dg-shine::after { content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 35%; pointer-events: none; background: linear-gradient(90deg,transparent,rgba(205,242,43,.18),transparent); transform: translateX(-150%) skewX(-20deg); animation: dg-sweep 6s ease-in-out infinite; }
      .dg-bar { position: relative; overflow: hidden; }
      .dg-bar::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg,transparent,rgba(250,248,243,.8),transparent); animation: dg-bar 2.2s linear infinite; }
      .dg-float { animation: dg-float 4s ease-in-out infinite; }
      .dg-ring { animation: dg-spin 24s linear infinite; }
      .dg-bell { transform-origin: 50% 0; animation: dg-bell 2.5s ease-in-out infinite; }
      .dg-pop { transform-origin: top right; animation: dg-pop .25s ease backwards; }
      .dg-spark { opacity: 0; animation: dg-rise 7s ease-in infinite; }

      @keyframes dg-pan { to { background-position: 200% center; } }
      @keyframes dg-in { from { opacity: 0; transform: translateY(24px) scale(.97); } }
      @keyframes dg-sweep { 0%,65% { transform: translateX(-150%) skewX(-20deg); } 100% { transform: translateX(450%) skewX(-20deg); } }
      @keyframes dg-bar { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
      @keyframes dg-float { 50% { transform: translateY(-6px); } }
      @keyframes dg-spin { to { transform: rotate(360deg); } }
      @keyframes dg-bell { 0%,60%,100% { transform: rotate(0); } 68% { transform: rotate(18deg); } 76% { transform: rotate(-15deg); } 84% { transform: rotate(9deg); } 92% { transform: rotate(-5deg); } }
      @keyframes dg-pop { from { opacity: 0; transform: translateY(-10px) scale(.95); } }
      @keyframes dg-rise { 0% { transform: translateY(0) rotate(0); opacity: 0; } 20% { opacity: .9; } 100% { transform: translateY(-120px) rotate(200deg); opacity: 0; } }

      @media (prefers-reduced-motion: reduce) {
        .dg-root *, .dg-root *::before, .dg-root *::after { animation: none !important; transition: none !important; }
      }
    `}</style>
  );
}

// Counts up to a numeric value; shows non-numbers (like "—") unchanged
function CountUp({ value }) {
  const target = Number(value);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!Number.isFinite(target)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(target);
      return;
    }

    let frame;
    let start;
    const step = (time) => {
      start ??= time;
      const progress = Math.min(1, (time - start) / 1200);
      setShown(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frame);
  }, [target]);

  return Number.isFinite(target) ? shown : value;
}

// ==========================================
// SUB-COMPONENT: SIDEBAR
// ==========================================

function Sidebar({ activeMenu, open, setOpen, onLogout }) {
  const navigate = useNavigate();

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation sidebar"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-[#08090B]/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#FAF8F3]/25 bg-[#08090B] transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* SIDEBAR BRAND HEADER */}
        <div className="flex h-18 shrink-0 items-center justify-between border-b border-[#FAF8F3]/25 px-5">
          <Link
            to="/dashboard"
            className="group flex items-center gap-3"
            onClick={() => setOpen(false)}
          >
            <div className="flex h-9 w-9 items-center justify-center dg-gold rounded-xl shadow-[0_6px_18px_rgba(8,9,11,0.35)] transition duration-200 group-hover:scale-105">
              <Command size={18} className="text-[#08090B]" />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-base font-semibold tracking-tight text-[#FAF8F3]">
                code<span className="text-[#CDF22B]">pilot</span>
              </span>
              <span className="rounded border border-[#FAF8F3]/25 bg-[#FAF8F3]/[0.08] px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wider text-[#FAF8F3]/70">
                v2.0
              </span>
            </div>
          </Link>

          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-[#FAF8F3]/70 transition duration-200 hover:bg-[#FAF8F3]/[0.08] hover:text-[#CDF22B] lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* NAVIGATION GROUPS */}
        <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-5">
          {menuGroups.map((group) => (
            <div key={group.label} className="mb-6 last:mb-0">
              <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FAF8F3]/70 font-mono">
                {group.label}
              </p>

              <nav className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeMenu === item.label;

                  return (
                    <button
                      type="button"
                      key={item.label}
                      onClick={() => {
                        setOpen(false);
                        navigate(item.path);
                      }}
                      className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-medium transition-all duration-200 hover:translate-x-1 ${
                        active
                          ? "border border-[#FAF8F3]/30 bg-[#FAF8F3]/12 text-[#FAF8F3] shadow-sm shadow-[#FAF8F3]/10"
                          : "border border-transparent text-[#FAF8F3]/70 hover:border-[#FAF8F3]/60 hover:bg-[#FAF8F3]/[0.08] hover:text-[#CDF22B]"
                      }`}
                    >
                      <Icon
                        size={15}
                        className={`transition duration-150 ${
                          active
                            ? "text-[#CDF22B]"
                            : "text-[#FAF8F3]/70 group-hover:text-[#CDF22B]"
                        }`}
                      />

                      <span>{item.label}</span>

                      {active && (
                        <span className="ml-auto flex h-1.5 w-1.5 rounded-full bg-[#CDF22B] shadow-[0_0_8px_#CDF22B]" />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* BOTTOM WORKSPACE ACTION & LOGOUT */}
        <div className="shrink-0 space-y-2 border-t border-[#FAF8F3]/25 p-3.5">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate("/workspace");
            }}
            className="group flex w-full items-center justify-between rounded-xl border border-[#FAF8F3]/25 bg-[#FAF8F3]/[0.08] px-3.5 py-2.5 text-xs font-medium text-[#FAF8F3] transition duration-200 hover:border-[#FAF8F3]/40 hover:bg-[#FAF8F3]/10 hover:text-[#CDF22B]"
          >
            <span className="flex items-center gap-2">
              <Terminal size={14} className="text-[#CDF22B]" />
              Quick Workspace
            </span>
            <ArrowUpRight
              size={14}
              className="text-[#FAF8F3]/70 transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#CDF22B]"
            />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-medium text-[#FAF8F3]/70 transition duration-150 hover:bg-[#FAF8F3]/10 hover:text-[#FAF8F3]"
          >
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}

// ==========================================
// SUB-COMPONENT: NOTIFICATION DROPDOWN
// ==========================================

function NotificationDropdown({
  open,
  unreadCount,
  notifications,
  loading,
  error,
  actionLoading,
  dropdownRef,
  onMarkAllRead,
  onItemClick,
  onRefresh,
  onViewAll,
}) {
  if (!open) return null;

  return (
    <div
      ref={dropdownRef}
      className="dg-pop absolute right-0 top-13 z-50 w-[min(380px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-[#08090B]/25 bg-[#FAF8F3] shadow-2xl shadow-[#08090B]/20 backdrop-blur-2xl"
    >
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-[#08090B]/25 px-4 py-3.5">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#08090B] font-mono">
            Notifications
          </h3>
          {unreadCount > 0 && (
            <span className="rounded-full bg-[#08090B]/20 border border-[#08090B]/30 px-2 py-0.5 text-[10px] font-semibold text-[#08090B] font-mono">
              {unreadCount} new
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0 || actionLoading}
          className="flex items-center gap-1.5 text-[11px] font-medium text-[#08090B]/70 transition duration-150 hover:text-[#08090B] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <CheckCheck size={13} />
          {actionLoading ? "Updating..." : "Mark all read"}
        </button>
      </div>

      {/* ERROR NOTICE */}
      {error && (
        <div
          role="alert"
          className="border-b border-[#08090B] bg-[#08090B]/[0.06] px-4 py-2 text-xs font-semibold text-[#08090B]"
        >
          {error}
        </div>
      )}

      {/* LIST */}
      <div className="max-h-[min(380px,55vh)] divide-y divide-[#08090B]/25 overflow-y-auto">
        {loading && (
          <div className="flex items-center justify-center gap-2 p-8 text-xs text-[#08090B]/70">
            <RefreshCw size={14} className="animate-spin text-[#08090B]" />
            Loading updates...
          </div>
        )}

        {!loading && notifications.length === 0 && (
          <div className="flex flex-col items-center px-4 py-10 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#08090B]/25 bg-[#08090B]/[0.08]">
              <Bell size={18} className="text-[#08090B]/70" />
            </div>
            <h4 className="mt-3 text-xs font-semibold text-[#08090B]">
              No notifications yet
            </h4>
            <p className="mt-1 text-[11px] text-[#08090B]/70">
              Workflow alerts and background task status appear here.
            </p>
          </div>
        )}

        {!loading &&
          notifications.map((notification) => {
            const Icon = notificationIcons[notification.type] || Bell;

            return (
              <button
                type="button"
                key={notification._id}
                onClick={() => onItemClick(notification)}
                className={`group flex w-full gap-3 px-4 py-3 text-left transition duration-150 hover:bg-[#08090B]/[0.08] ${
                  notification.isRead
                    ? "bg-transparent opacity-80"
                    : "bg-[#08090B]/[0.05]"
                }`}
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    notification.isRead
                      ? "bg-[#08090B]/[0.08] text-[#08090B]/70"
                      : "border border-[#08090B]/30 bg-[#08090B]/15 text-[#08090B]"
                  }`}
                >
                  <Icon size={14} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h5
                      className={`text-xs leading-snug font-medium transition duration-150 ${
                        notification.isRead
                          ? "text-[#08090B]"
                          : "text-[#08090B] font-semibold group-hover:text-[#08090B]"
                      }`}
                    >
                      {notification.title}
                    </h5>

                    {!notification.isRead && (
                      <span
                        className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#08090B] shadow-[0_0_6px_#CDF22B]"
                        aria-label="Unread item"
                      />
                    )}
                  </div>

                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#08090B]/70">
                    {notification.message}
                  </p>

                  <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-[#08090B]/70 font-mono">
                    <Clock size={11} />
                    <span>{formatUpdatedAt(notification.createdAt)}</span>
                  </div>
                </div>
              </button>
            );
          })}
      </div>

      {/* FOOTER */}
      <div className="flex items-center justify-between border-t border-[#08090B]/25 bg-[#FAF8F3] p-3">
        <button
          type="button"
          onClick={onRefresh}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[#08090B]/70 transition duration-150 hover:bg-[#08090B]/[0.08] hover:text-[#08090B]"
        >
          <RefreshCw size={12} />
          Refresh
        </button>

        <button
          type="button"
          onClick={onViewAll}
          className="flex items-center gap-1 dg-gold rounded-lg px-3 py-1.5 text-[11px] font-semibold text-[#08090B] transition duration-150 hover:brightness-105 shadow-[0_0_12px_rgba(8,9,11,0.3)]"
        >
          View all
          <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}

// ==========================================
// SUB-COMPONENT: COMMAND HEADER
// ==========================================

function CommandHeader({
  activeMenu,
  onOpenSidebar,
  search,
  setSearch,
  notificationOpen,
  profileOpen,
  profileDropdownRef,
  unreadCount,
  notifications,
  notificationLoading,
  notificationError,
  notificationActionLoading,
  notificationDropdownRef,
  onNotificationToggle,
  onNotificationClick,
  onMarkAllRead,
  onRefreshNotifications,
  onViewAllNotifications,
  profile,
  profileLoading,
  avatarInitial,
  onProfileToggle,
  onViewNotifications,
  onViewSettings,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-[#08090B]/25 bg-[#FAF8F3]/85 px-4 backdrop-blur-xl md:px-8">
      {/* LEFT: MOBILE TOGGLE & BREADCRUMB */}
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          aria-label="Open mobile navigation"
          onClick={onOpenSidebar}
          className="rounded-lg p-1.5 text-[#08090B]/70 transition duration-150 hover:bg-[#08090B]/[0.08] hover:text-[#08090B] lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#08090B]/70">
            workspace
          </span>
          <span className="text-[#08090B]/70 font-mono">/</span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#08090B]">
              {activeMenu}
            </span>
            <span className="hidden sm:inline-flex h-1.5 w-1.5 rounded-full bg-[#08090B] shadow-[0_0_6px_#CDF22B]" />
          </div>
        </div>
      </div>

      {/* RIGHT: SEARCH, NOTIFICATIONS, PROFILE */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* RECENT PROJECTS SEARCH */}
        <div className="relative hidden md:block">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#08090B]/70"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects..."
            className="w-56 rounded-xl border border-[#08090B]/25 bg-[#FAF8F3] py-2 pl-8 pr-3 text-xs text-[#08090B] placeholder:text-[#08090B]/60 outline-none transition duration-150 focus:border-[#08090B] focus:ring-1 focus:ring-[#08090B]/30"
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search query"
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#08090B]/70 hover:text-[#08090B]"
            >
              <X size={12} />
            </button>
          )}
        </div>

        {/* NOTIFICATION HUB */}
        <div className="relative">
          <button
            type="button"
            aria-label={`Notifications${
              unreadCount > 0 ? `, ${unreadCount} unread` : ""
            }`}
            aria-expanded={notificationOpen}
            onClick={onNotificationToggle}
            className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition duration-150 ${
              notificationOpen
                ? "border-[#08090B] bg-[#08090B]/15 text-[#08090B]"
                : "border-[#08090B]/25 bg-[#FAF8F3] text-[#08090B]/70 hover:border-[#08090B]/60 hover:text-[#08090B]"
            }`}
          >
            <Bell size={16} className={unreadCount > 0 ? "dg-bell" : ""} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#08090B] px-1 text-[9px] font-bold text-[#FAF8F3] shadow-[0_0_8px_rgba(8,9,11,0.7)] font-mono">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          <NotificationDropdown
            open={notificationOpen}
            unreadCount={unreadCount}
            notifications={notifications}
            loading={notificationLoading}
            error={notificationError}
            actionLoading={notificationActionLoading}
            dropdownRef={notificationDropdownRef}
            onMarkAllRead={onMarkAllRead}
            onItemClick={onNotificationClick}
            onRefresh={onRefreshNotifications}
            onViewAll={onViewAllNotifications}
          />
        </div>

        {/* USER PROFILE */}
        <div ref={profileDropdownRef} className="relative">
          <button
            type="button"
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            onClick={onProfileToggle}
            className={`flex h-9 items-center gap-1.5 rounded-xl border px-1.5 pr-2 text-xs font-bold transition duration-150 ${
              profileOpen
                ? "border-[#08090B] bg-[#08090B]/15 text-[#08090B]"
                : "border-[#08090B]/40 bg-[#08090B]/15 text-[#08090B] hover:border-[#08090B]"
            }`}
          >
            <span className="flex h-6.5 w-6.5 items-center justify-center rounded-lg bg-[#08090B]/20 shadow-[0_0_12px_rgba(8,9,11,0.25)]">
              {profileLoading ? "…" : avatarInitial}
            </span>
            <ChevronDown
              size={12}
              className={`hidden text-[#08090B]/70 transition-transform sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <div className="dg-pop absolute right-0 top-13 z-50 w-[min(300px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-[#08090B]/25 bg-[#FAF8F3] shadow-2xl shadow-[#08090B]/20">
              <div className="border-b border-[#08090B]/25 bg-[#FAF8F3] px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#08090B]/40 bg-[#08090B]/20 text-base font-bold text-[#08090B]">
                    {profileLoading ? "…" : avatarInitial}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#08090B]">
                      {profileLoading
                        ? "Loading profile..."
                        : profile?.fullName?.trim() || "Developer"}
                    </p>
                    <p className="mt-1 truncate text-[11px] text-[#08090B]/70">
                      {profileLoading
                        ? "Please wait"
                        : profile?.email || "Email unavailable"}
                    </p>
                  </div>
                </div>

                {profile?.isVerified !== undefined && (
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#08090B]/25 bg-[#FAF8F3] px-2 py-1 text-[10px] font-medium text-[#08090B]/70">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        profile.isVerified ? "bg-[#CDF22B] ring-1 ring-[#08090B]" : "bg-[#08090B]/40"
                      }`}
                    />
                    {profile.isVerified ? "Verified account" : "Verification pending"}
                  </div>
                )}
              </div>

              <div className="p-2">
                <button
                  type="button"
                  onClick={onViewNotifications}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#08090B] transition hover:bg-[#08090B]/10 hover:text-[#08090B]"
                >
                  <Bell size={15} />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="ml-auto rounded-full bg-[#08090B]/20 px-2 py-0.5 text-[10px] font-bold text-[#08090B]">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onViewSettings}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#08090B] transition hover:bg-[#08090B]/10 hover:text-[#08090B]"
                >
                  <Settings size={15} />
                  Profile settings
                </button>
              </div>

              <div className="border-t border-[#08090B]/25 p-2">
                <button
                  type="button"
                  onClick={onLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#08090B]/70 transition hover:bg-[#08090B]/10 hover:text-[#08090B]"
                >
                  <LogOut size={15} />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

// ==========================================
// SUB-COMPONENT: WELCOME HERO
// ==========================================

function WelcomeHero({
  profile,
  profileLoading,
  profileError,
  displayName,
  onNewProject,
  onViewProjects,
}) {
  return (
    <section className="dg-in dg-shine relative mb-8 overflow-hidden rounded-2xl border border-[#FAF8F3]/25 bg-gradient-to-b from-[#08090B] to-[#08090B] p-6 md:p-8">
      {/* SUBTLE BACKGROUND GLOW */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#FAF8F3]/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-[#FAF8F3]/5 blur-3xl" />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {[220, 340].map((size, i) => (
          <div
            key={size}
            className="dg-ring absolute rounded-full border border-[#FAF8F3]/20"
            style={{ width: size, height: size, right: 60 - size / 2, top: `calc(50% - ${size / 2}px)`, animationDirection: i ? "reverse" : "normal" }}
          >
            <span className="dg-gold absolute -top-1.5 left-1/2 h-3 w-3 rounded-full" />
          </div>
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <span
            key={i}
            className="dg-spark absolute text-[#CDF22B]"
            style={{ left: `${(i * 37 + 7) % 100}%`, top: `${55 + ((i * 23) % 40)}%`, fontSize: 8 + (i % 4) * 3, animationDelay: `${(i % 7) * 0.9}s` }}
          >
            ✦
          </span>
        ))}
      </div>

      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#FAF8F3]/30 bg-[#FAF8F3]/10 px-3 py-1 text-[10px] font-semibold tracking-wider text-[#CDF22B] font-mono">
            <Sparkles size={12} className="animate-pulse" />
            <span>DEVELOPER COMMAND CENTER</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#FAF8F3] md:text-3xl lg:text-4xl">
            Welcome back,{" "}
            <span className="dg-gold-text">{profileLoading ? "Developer" : displayName}</span>
            <span className="text-[#CDF22B]">.</span>
          </h1>

          <p className="mt-2 text-xs leading-relaxed text-[#FAF8F3]/70 sm:text-sm">
            What would you like to build today? Choose an AI agent or resume your coding workspace.
          </p>

          {profile?.email && (
            <p className="mt-2 text-[11px] font-mono text-[#FAF8F3]/70">
              Signed in as <span className="text-[#FAF8F3]">{profile.email}</span>
            </p>
          )}

          {profileError && (
            <div
              role="alert"
              className="mt-3 inline-block rounded-lg border border-[#FAF8F3] bg-[#FAF8F3]/[0.06] px-3 py-1.5 text-xs font-semibold text-[#FAF8F3]"
            >
              {profileError}
            </div>
          )}
        </div>

        {/* HERO CTA BUTTONS */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onNewProject}
            className="group flex items-center justify-center gap-2 dg-gold dg-shine rounded-xl px-5 py-3 text-xs font-semibold text-[#08090B] shadow-[0_10px_24px_rgba(8,9,11,0.35)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(8,9,11,0.45)]"
          >
            <Plus size={15} />
            New Project
          </button>

          <button
            type="button"
            onClick={onViewProjects}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#FAF8F3]/25 bg-[#FAF8F3]/[0.08] px-5 py-3 text-xs font-medium text-[#FAF8F3] transition duration-200 hover:border-[#FAF8F3]/60 hover:bg-[#FAF8F3]/[0.08] hover:text-[#CDF22B]"
          >
            <FolderOpen size={15} />
            All Projects
            <ChevronRight size={14} className="text-[#FAF8F3]/70" />
          </button>
        </div>
      </div>
    </section>
  );
}

// ==========================================
// SUB-COMPONENT: PROJECT TELEMETRY CARDS
// ==========================================

function ProjectTelemetry({ stats, loading }) {
  const total = Number(stats?.totalProjects) || 0;
  const completed = Number(stats?.completedProjects) || 0;
  const inProgress = Number(stats?.inProgressProjects) || 0;

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const inProgressRate = total > 0 ? Math.round((inProgress / total) * 100) : 0;

  const telemetryItems = [
    {
      title: "Total Projects",
      value: loading ? "—" : total,
      subtext: "Saved repositories & workspaces",
      icon: FolderOpen,
      iconColor: "text-[#08090B]",
      pill: "Registry",
      barColor: "bg-[#08090B]",
      barWidth: total > 0 ? "100%" : "0%",
    },
    {
      title: "In Progress",
      value: loading ? "—" : inProgress,
      subtext: `${inProgressRate}% of active codebase`,
      icon: Activity,
      iconColor: "text-[#08090B]",
      pill: "Active",
      barColor: "bg-[#08090B]",
      barWidth: `${inProgressRate}%`,
    },
    {
      title: "Completed",
      value: loading ? "—" : completed,
      subtext: `${completionRate}% overall completion`,
      icon: Code2,
      iconColor: "text-[#08090B]",
      pill: "Shipped",
      barColor: "bg-[#08090B]",
      barWidth: `${completionRate}%`,
    },
  ];

  return (
    <section className="dg-stagger mb-6 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
      {telemetryItems.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="dg-lift group relative overflow-hidden rounded-2xl border border-[#08090B]/25 bg-[#FAF8F3] p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#08090B]/70">
                {item.title}
              </span>

              <div className="flex items-center gap-2">
                <span className="rounded border border-[#08090B]/25 bg-[#08090B]/[0.08] px-2 py-0.5 text-[9px] font-mono text-[#08090B]/70">
                  {item.pill}
                </span>
                <Icon size={16} className={item.iconColor} />
              </div>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight text-[#08090B] tabular-nums">
                <CountUp value={item.value} />
              </p>
            </div>

            {/* PROGRESS METER */}
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#08090B]/[0.08]">
              <div
                className={`dg-bar h-full rounded-full transition-all duration-700 ease-out ${item.barColor}`}
                style={{ width: item.barWidth }}
              />
            </div>

            <p className="mt-2 text-[11px] text-[#08090B]/70 font-mono">
              {item.subtext}
            </p>
          </div>
        );
      })}
    </section>
  );
}

// ==========================================
// SUB-COMPONENT: ACTIVITY METRICS STRIP
// ==========================================

function ActivityMetricsStrip({ stats, loading }) {
  const metricItems = [
    {
      title: "Code Generated",
      value: loading ? "—" : stats.codeGenerated,
      icon: Code2,
      accent: "text-[#08090B]",
    },
    {
      title: "Bugs Fixed",
      value: loading ? "—" : stats.bugsFixed,
      icon: Bug,
      accent: "text-[#08090B]",
    },
    {
      title: "Code Explained",
      value: loading ? "—" : stats.codeExplained,
      icon: BookOpen,
      accent: "text-[#08090B]",
    },
    {
      title: "Code Optimized",
      value: loading ? "—" : stats.codeOptimized,
      icon: Zap,
      accent: "text-[#08090B]",
    },
    {
      title: "Code Reviewed",
      value: loading ? "—" : stats.codeReviewed,
      icon: Search,
      accent: "text-[#08090B]",
    },
  ];

  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[11px] font-mono uppercase tracking-wider text-[#08090B]/70">
          AI Engine Telemetry
        </h2>
        <span className="text-[10px] font-mono text-[#08090B]/70">
          5 Core Pipelines
        </span>
      </div>

      <div className="dg-stagger grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {metricItems.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="dg-lift rounded-xl border border-[#08090B]/25 bg-[#FAF8F3] px-4 py-3"
            >
              <div className="flex items-center justify-between text-[#08090B]/70">
                <span className="truncate text-[11px] font-medium">
                  {item.title}
                </span>
                <Icon size={13} className={item.accent} />
              </div>

              <p className="mt-2 text-xl font-bold tracking-tight text-[#08090B] tabular-nums">
                <CountUp value={item.value} />
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ==========================================
// SUB-COMPONENT: QUICK ACTION LAUNCHERS
// ==========================================

function QuickActionLaunchers({ onNavigate }) {
  return (
    <section className="mb-8">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[#08090B]">
            Developer Command Tools
          </h2>
          <p className="mt-0.5 text-xs text-[#08090B]/70">
            Select a specialized AI workflow or launch your execution workspace
          </p>
        </div>

        <span className="hidden text-[10px] font-mono uppercase tracking-wider text-[#08090B]/70 sm:block">
          Active Suite (7)
        </span>
      </div>

      <div className="dg-stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
        {quickActions.map((action) => {
          const Icon = action.icon;
          const accent = accentStyles[action.accent];

          return (
            <button
              type="button"
              key={action.title}
              onClick={() => onNavigate(action.path)}
              className={`dg-lift dg-shine group relative overflow-hidden rounded-2xl border border-[#08090B]/25 bg-[#FAF8F3] p-5 text-left ${accent.hoverBorder}`}
            >
              <span
                className={`absolute inset-x-0 top-0 h-0.5 ${accent.line}`}
              />

              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#08090B]/70">
                  {action.kicker}
                </span>

                <ArrowUpRight
                  size={15}
                  className="text-[#08090B]/70 transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#08090B]"
                />
              </div>

              <div className={`dg-float mt-4 flex h-10 w-10 items-center justify-center rounded-xl ${accent.tile}`}>
                <Icon size={18} className={accent.icon} />
              </div>

              <h3 className="mt-3.5 text-sm font-semibold text-[#08090B] group-hover:text-[#08090B]">
                {action.title}
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-[#08090B]/70">
                {action.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function WorkflowStarter({ onStart }) {
  const [topic, setTopic] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!topic.trim()) return;
    onStart(topic.trim());
  }

  return (
    <section className="mb-8 overflow-hidden rounded-2xl border border-[#08090B]/30 bg-gradient-to-br from-[#FAF8F3] via-[#FAF8F3] to-[#FAF8F3]">
      <div className="grid gap-6 p-5 md:grid-cols-[1fr_1.2fr] md:items-center md:p-7">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#08090B]/25 bg-[#08090B]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#08090B]">
            <GitBranch size={13} />
            AI workflow studio
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[#08090B] sm:text-2xl">
            Make complex topics easy to follow.
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#08090B]/70">
            Enter a process or concept to get a visual, step-by-step explanation
            with decision points and a key takeaway.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label htmlFor="dashboard-workflow-topic" className="sr-only">
            Topic to visualize
          </label>
          <textarea
            id="dashboard-workflow-topic"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            rows={2}
            maxLength={3000}
            placeholder="Try: How does an online payment work?"
            className="w-full resize-y rounded-xl border border-[#08090B]/30 bg-[#FAF8F3] px-4 py-3 text-sm text-[#08090B] outline-none transition focus:border-[#08090B] focus:ring-2 focus:ring-[#08090B]/20"
          />
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p className="text-xs text-[#08090B]/70">
              AI explains each step in plain language.
            </p>
            <button
              type="submit"
              disabled={!topic.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#CDF22B] ring-1 ring-inset ring-[#08090B]/35 px-4 py-2.5 text-sm font-semibold text-[#08090B] transition hover:bg-[#CDF22B]/80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Visualize workflow
              <ArrowUpRight size={15} />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

// ==========================================
// SUB-COMPONENT: RECENT PROJECTS CONSOLE
// ==========================================

function RecentProjectsConsole({
  projects,
  loading,
  error,
  search,
  setSearch,
  onNavigate,
}) {
  return (
    <div className="dg-in rounded-2xl border border-[#08090B]/25 bg-[#FAF8F3] shadow-lg shadow-[#08090B]/5">
      {/* CONSOLE HEADER */}
      <div className="flex flex-col gap-3.5 border-b border-[#08090B]/25 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-[#08090B]">
              Recent Projects
            </h2>
            <span className="rounded bg-[#08090B]/[0.08] px-1.5 py-0.5 text-[10px] font-mono text-[#08090B]/70">
              {projects.length}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#08090B]/70">
            Continue working on your latest codebases
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {/* MOBILE SEARCH */}
          <div className="relative md:hidden">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#08090B]/70"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter..."
              className="w-full rounded-xl border border-[#08090B]/25 bg-[#FAF8F3] py-2 pl-8 pr-3 text-xs text-[#08090B] placeholder:text-[#08090B]/60 outline-none focus:border-[#08090B]"
            />
          </div>

          <button
            type="button"
            onClick={() => onNavigate("/projects")}
            className="flex items-center gap-1 text-xs font-medium text-[#08090B] transition duration-150 hover:text-[#08090B]"
          >
            View all
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* PROJECTS LIST */}
      <div className="divide-y divide-[#08090B]/25">
        {loading && (
          <div className="flex items-center justify-center gap-2 p-8 text-xs text-[#08090B]/70">
            <RefreshCw size={14} className="animate-spin text-[#08090B]" />
            Loading projects...
          </div>
        )}

        {!loading && error && (
          <div className="p-6">
            <p role="alert" className="text-xs font-semibold text-[#08090B]">
              {error}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 text-xs font-semibold text-[#08090B] hover:text-[#08090B]"
            >
              Retry
            </button>
          </div>
        )}

        {!loading &&
          !error &&
          projects.map((project) => {
            const langDotColor = getLanguageColor(project.language);

            return (
              <div
                key={project._id}
                className="dg-in group flex flex-col justify-between gap-3 px-5 py-3.5 transition-all hover:pl-7 duration-200 hover:bg-[#08090B]/[0.08] sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#08090B]/25 bg-[#08090B]/[0.08]">
                    <Code2 size={18} className="text-[#08090B]" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-xs font-semibold text-[#08090B] group-hover:text-[#08090B]">
                      {project.name}
                    </h3>

                    <div className="mt-1 flex items-center gap-2 text-[11px] text-[#08090B]/70 font-mono">
                      <span className="flex items-center gap-1.5">
                        <span className={`h-1.5 w-1.5 rounded-full ${langDotColor}`} />
                        {project.language || "Plain Text"}
                      </span>
                      <span>·</span>
                      <span>{formatUpdatedAt(project.updatedAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-medium ${
                      project.status === "Completed"
                        ? "border border-[#08090B] bg-[#CDF22B] text-[#08090B]"
                        : project.status === "Archived"
                        ? "border border-[#08090B]/25 bg-[#08090B]/[0.08] text-[#08090B]/70"
                        : "border border-[#08090B]/40 bg-[#FAF8F3] text-[#08090B]"
                    }`}
                  >
                    {project.status || "In progress"}
                  </span>

                  <button
                    type="button"
                    onClick={() => onNavigate("/workspace")}
                    className="rounded-lg p-1 text-[#08090B]/70 transition duration-150 hover:bg-[#08090B]/[0.08] hover:text-[#08090B]"
                    title="Open workspace"
                  >
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}

        {!loading && !error && projects.length === 0 && (
          <div className="p-8 text-center">
            <p className="text-xs text-[#08090B]/70">
              No matching projects found.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// SUB-COMPONENT: CHRONOLOGICAL ACTIVITY
// ==========================================

function ChronologicalActivityTimeline({
  activities,
  loading,
  error,
  onNavigate,
}) {
  return (
    <div className="dg-in rounded-2xl border border-[#08090B]/25 bg-[#FAF8F3] shadow-lg shadow-[#08090B]/5">
      {/* TIMELINE HEADER */}
      <div className="flex items-center justify-between border-b border-[#08090B]/25 p-5">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[#08090B]">
            Activity Stream
          </h2>
          <p className="mt-0.5 text-xs text-[#08090B]/70">
            Recorded workspace events
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("/history")}
          className="flex items-center gap-1 text-xs font-medium text-[#08090B] transition duration-150 hover:text-[#08090B]"
        >
          View history
          <ChevronRight size={14} />
        </button>
      </div>

      {/* TIMELINE BODY */}
      <div className="p-5">
        {loading && (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#08090B]/70">
            <RefreshCw size={14} className="animate-spin text-[#08090B]" />
            Loading timeline...
          </div>
        )}

        {!loading && error && (
          <div>
            <p role="alert" className="text-xs font-semibold text-[#08090B]">
              {error}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 text-xs font-semibold text-[#08090B] hover:text-[#08090B]"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-4">
            {activities.map((activity, index) => {
              const Icon = activityIcons[activity.action] || Activity;

              return (
                <div
                  key={activity._id}
                  className="dg-in relative flex gap-3 pb-3 last:pb-0"
                >
                  {/* VERTICAL TRACK LINE */}
                  {index < activities.length - 1 && (
                    <span className="absolute left-[15px] top-8 h-[calc(100%-8px)] w-px bg-[#08090B]/[0.08]" />
                  )}

                  <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#08090B]/30 bg-[#08090B]/10 text-[#08090B]">
                    <Icon size={14} />
                  </div>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <h4 className="text-xs font-semibold text-[#08090B]">
                      {activity.title}
                    </h4>

                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#08090B]/70">
                      {activity.description || "Workspace activity recorded"}
                    </p>

                    {activity.project?.name && (
                      <p className="mt-1 text-[10px] font-mono text-[#08090B]/70">
                        Project: <span className="text-[#08090B]/70">{activity.project.name}</span>
                      </p>
                    )}

                    <p className="mt-1.5 text-[10px] font-mono text-[#08090B]/70">
                      {formatUpdatedAt(activity.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}

            {activities.length === 0 && (
              <div className="flex flex-col items-center py-8 text-center">
                <Activity size={24} className="text-[#08090B]/70" />
                <h4 className="mt-3 text-xs font-semibold text-[#08090B]">
                  No activity recorded
                </h4>
                <p className="mt-1 text-[11px] text-[#08090B]/70">
                  Operations from code generation, debugging and optimization will be logged here.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// MASTER DASHBOARD COMPONENT
// ==========================================

export default function Dashboard() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");

  // ==========================================
  // PROFILE STATE
  // ==========================================

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  // ==========================================
  // PROJECT STATISTICS
  // ==========================================

  const [dashboardStats, setDashboardStats] = useState({
    totalProjects: 0,
    completedProjects: 0,
    inProgressProjects: 0,
  });

  const [recentProjects, setRecentProjects] = useState([]);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  // ==========================================
  // ACTIVITY STATISTICS
  // ==========================================

  const [activityStats, setActivityStats] = useState({
    codeGenerated: 0,
    bugsFixed: 0,
    codeExplained: 0,
    codeOptimized: 0,
    codeReviewed: 0,
  });

  const [recentActivities, setRecentActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState("");

  // ==========================================
  // NOTIFICATION STATE
  // ==========================================

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(true);
  const [notificationError, setNotificationError] = useState("");

  const [notificationActionLoading, setNotificationActionLoading] =
    useState(false);

  const notificationDropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);

  // Baseline tracking ref so existing notifications don't trigger alerts on first load
  const knownNotificationIds = useRef(null);

  // Re-entrancy guard
  const notificationRequestInProgress = useRef(false);

  // ==========================================
  // OPERATION 1: LOAD USER PROFILE
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const data = await apiRequest("/api/auth/me");

        if (isMounted) {
          setProfile(data.user);
          setProfileError("");
        }
      } catch (error) {
        if (isMounted) {
          setProfileError(
            error.message || "Unable to load your profile."
          );
        }
      } finally {
        if (isMounted) {
          setProfileLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================
  // OPERATION 2: LOAD PROJECT DATA
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const loadDashboardData = async () => {
      try {
        const data = await apiRequest(
          "/api/projects/dashboard/stats"
        );

        if (!data.success) {
          throw new Error("Unable to load dashboard statistics.");
        }

        if (isMounted) {
          setDashboardStats({
            totalProjects: data.stats?.totalProjects ?? 0,
            completedProjects: data.stats?.completedProjects ?? 0,
            inProgressProjects: data.stats?.inProgressProjects ?? 0,
          });

          setRecentProjects(
            Array.isArray(data.recentProjects)
              ? data.recentProjects
              : []
          );

          setDashboardError("");
        }
      } catch (error) {
        if (isMounted) {
          setDashboardError(
            error.message || "Unable to load dashboard projects."
          );
        }
      } finally {
        if (isMounted) {
          setDashboardLoading(false);
        }
      }
    };

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================
  // OPERATIONS 3 & 4: LOAD ACTIVITY STATS & LIST
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const loadActivityData = async () => {
      try {
        const [statsData, activitiesData] = await Promise.all([
          apiRequest("/api/activities/stats"),
          apiRequest("/api/activities"),
        ]);

        if (!statsData.success || !activitiesData.success) {
          throw new Error("Unable to load activity data.");
        }

        if (isMounted) {
          setActivityStats({
            codeGenerated: statsData.stats?.codeGenerated ?? 0,
            bugsFixed: statsData.stats?.bugsFixed ?? 0,
            codeExplained: statsData.stats?.codeExplained ?? 0,
            codeOptimized: statsData.stats?.codeOptimized ?? 0,
            codeReviewed: statsData.stats?.codeReviewed ?? 0,
          });

          setRecentActivities(
            Array.isArray(activitiesData.activities)
              ? activitiesData.activities
              : []
          );

          setActivityError("");
        }
      } catch (error) {
        if (isMounted) {
          setActivityError(
            error.message || "Unable to load activity data."
          );
        }
      } finally {
        if (isMounted) {
          setActivityLoading(false);
        }
      }
    };

    loadActivityData();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================
  // OPERATION 5: LOAD NOTIFICATIONS + ALERTS
  // ==========================================

  const loadNotifications = useCallback(async (silent = false) => {
    if (notificationRequestInProgress.current) {
      return;
    }

    notificationRequestInProgress.current = true;

    try {
      if (!silent) {
        setNotificationLoading(true);
      }

      const data = await apiRequest(
        "/api/notifications?page=1&limit=50"
      );

      if (!data.success) {
        throw new Error("Unable to load notifications.");
      }

      const latestNotifications = Array.isArray(data.notifications)
        ? data.notifications
        : [];

      const latestIds = latestNotifications.map(
        (notification) => notification._id
      );

      // Baseline setup
      if (knownNotificationIds.current === null) {
        knownNotificationIds.current = new Set(latestIds);
      } else {
        const previousIds = knownNotificationIds.current;

        const newNotifications = latestNotifications
          .filter(
            (notification) =>
              !previousIds.has(notification._id) &&
              !notification.isRead
          )
          .reverse();

        newNotifications.forEach((notification) => {
          triggerNotificationAlert(notification);
        });

        knownNotificationIds.current = new Set(
          [...latestIds, ...previousIds].slice(0, 100)
        );
      }

      setNotifications(latestNotifications.slice(0, 8));
      setUnreadCount(Number(data.unreadCount) || 0);
      setNotificationError("");
    } catch (error) {
      setNotificationError(
        error.message || "Unable to load notifications."
      );
    } finally {
      notificationRequestInProgress.current = false;

      if (!silent) {
        setNotificationLoading(false);
      }
    }
  }, []);

  // ==========================================
  // 30-SECOND NOTIFICATION POLLING
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const initializeNotifications = async () => {
      await loadNotifications();
    };

    initializeNotifications();

    const intervalId = window.setInterval(() => {
      if (isMounted) {
        loadNotifications(true);
      }
    }, 30000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [loadNotifications]);

  // ==========================================
  // DISMISS NOTIFICATION ON OUTSIDE CLICK / ESC
  // ==========================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationDropdownRef.current &&
        !notificationDropdownRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }

      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscapeKey = (event) => {
      if (event.key === "Escape") {
        setNotificationOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, []);

  // ==========================================
  // TOGGLE NOTIFICATIONS + UNLOCK AUDIO
  // ==========================================

  const handleNotificationToggle = async () => {
    const preferences = getNotificationPreferences();

    if (preferences.soundEnabled) {
      await unlockNotificationAudio();
    }

    const willOpen = !notificationOpen;
    setProfileOpen(false);
    setNotificationOpen(willOpen);

    if (willOpen) {
      loadNotifications(true);
    }
  };

  const handleProfileToggle = () => {
    setNotificationOpen(false);
    setProfileOpen((previous) => !previous);
  };

  // ==========================================
  // OPERATION 6: MARK ONE NOTIFICATION READ
  // ==========================================

  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await apiRequest(
          `/api/notifications/${notification._id}/read`,
          {
            method: "PATCH",
          }
        );

        setNotifications((previous) =>
          previous.map((item) =>
            item._id === notification._id
              ? { ...item, isRead: true }
              : item
          )
        );

        setUnreadCount((previous) =>
          Math.max(0, previous - 1)
        );
      }

      setNotificationOpen(false);

      const destination = notification.link;

      if (
        typeof destination === "string" &&
        destination.startsWith("/") &&
        !destination.startsWith("//")
      ) {
        navigate(destination);
      }
    } catch (error) {
      setNotificationError(
        error.message || "Unable to update notification."
      );
    }
  };

  // ==========================================
  // OPERATION 7: MARK ALL NOTIFICATIONS READ
  // ==========================================

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0 || notificationActionLoading) {
      return;
    }

    try {
      setNotificationActionLoading(true);

      await apiRequest("/api/notifications/read-all", {
        method: "PATCH",
      });

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);
      setNotificationError("");
    } catch (error) {
      setNotificationError(
        error.message || "Unable to mark notifications as read."
      );
    } finally {
      setNotificationActionLoading(false);
    }
  };

  // ==========================================
  // AUTHENTICATION: LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("codepilot_token");
    sessionStorage.removeItem("codepilot_token");
    localStorage.removeItem("codepilot_user");
    sessionStorage.removeItem("codepilot_user");

    navigate("/login");
  };

  // ==========================================
  // DERIVED VALUES
  // ==========================================

  const currentPath = window.location.pathname;

  const displayName = profile?.fullName?.trim() || "Developer";

  const avatarInitial = displayName.charAt(0).toUpperCase() || "D";

  const activeMenu =
    menuItems.find((item) => item.path === currentPath)?.label ||
    "Overview";

  const filteredProjects = useMemo(() => {
    return recentProjects.filter((project) =>
      project.name?.toLowerCase().includes(search.toLowerCase())
    );
  }, [recentProjects, search]);

  // ==========================================
  // RENDER MASTER DASHBOARD
  // ==========================================

  return (
    <div className="dg-root min-h-screen bg-[#FAF8F3] text-[#08090B] antialiased">
      <ThemeStyles />

      {/* SIDEBAR NAVIGATION */}
      <Sidebar
        activeMenu={activeMenu}
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        onLogout={handleLogout}
      />

      <div className="min-h-screen lg:pl-64">
        {/* COMMAND CENTER HEADER */}
        <CommandHeader
          activeMenu={activeMenu}
          onOpenSidebar={() => setSidebarOpen(true)}
          search={search}
          setSearch={setSearch}
          notificationOpen={notificationOpen}
          profileOpen={profileOpen}
          profileDropdownRef={profileDropdownRef}
          unreadCount={unreadCount}
          notifications={notifications}
          notificationLoading={notificationLoading}
          notificationError={notificationError}
          notificationActionLoading={notificationActionLoading}
          notificationDropdownRef={notificationDropdownRef}
          onNotificationToggle={handleNotificationToggle}
          onNotificationClick={handleNotificationClick}
          onMarkAllRead={handleMarkAllAsRead}
          onRefreshNotifications={() => loadNotifications()}
          onViewAllNotifications={() => {
            setNotificationOpen(false);
            navigate("/notifications");
          }}
          profile={profile}
          profileLoading={profileLoading}
          avatarInitial={avatarInitial}
          onProfileToggle={handleProfileToggle}
          onViewNotifications={() => {
            setProfileOpen(false);
            navigate("/notifications");
          }}
          onViewSettings={() => {
            setProfileOpen(false);
            navigate("/settings");
          }}
          onLogout={handleLogout}
        />

        {/* MAIN COMMAND CENTER BODY */}
        <main className="mx-auto max-w-[1500px] p-4 sm:p-6 md:p-8">
          {/* WELCOME HERO */}
          <WelcomeHero
            profile={profile}
            profileLoading={profileLoading}
            profileError={profileError}
            displayName={displayName}
            onNewProject={() => navigate("/code-generator")}
            onViewProjects={() => navigate("/projects")}
          />

          {/* PROJECT TELEMETRY */}
          <ProjectTelemetry
            stats={dashboardStats}
            loading={dashboardLoading}
          />

          {/* AI ACTIVITY METRICS STRIP */}
          <ActivityMetricsStrip
            stats={activityStats}
            loading={activityLoading}
          />

          {/* WORKFLOW VISUALIZER ENTRY */}
          <WorkflowStarter
            onStart={(topic) =>
              navigate("/workflow-visualizer", { state: { topic } })
            }
          />

          {/* QUICK ACTION TOOL LAUNCHERS */}
          <QuickActionLaunchers
            onNavigate={(path) => navigate(path)}
          />

          {/* DUAL-COLUMN CONSOLE & TIMELINE */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
            {/* RECENT PROJECTS CONSOLE */}
            <RecentProjectsConsole
              projects={filteredProjects}
              loading={dashboardLoading}
              error={dashboardError}
              search={search}
              setSearch={setSearch}
              onNavigate={(path) => navigate(path)}
            />

            {/* CHRONOLOGICAL ACTIVITY STREAM */}
            <ChronologicalActivityTimeline
              activities={recentActivities}
              loading={activityLoading}
              error={activityError}
              onNavigate={(path) => navigate(path)}
            />
          </section>

          {/* COMMAND CENTER FOOTER */}
          <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#08090B]/25 pt-6 text-[11px] font-mono text-[#08090B]/70 sm:flex-row">
            <div className="flex items-center gap-2">
              <span className="flex h-1.5 w-1.5 rounded-full bg-[#08090B]" />
              <span>CODEPILOT COMMAND CENTER // 2026</span>
            </div>

            <p className="text-[#08090B]/70">
              AI-Powered Developer Cockpit
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}