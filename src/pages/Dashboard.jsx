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
    icon: "text-[#8A6508]",
    tile: "bg-[#C9A227]/10 border border-[#C9A227]/20",
    line: "bg-[#C9A227]",
    hoverBorder: "hover:border-[#C9A227]/50",
    badge: "text-[#8A6508] bg-[#C9A227]/10 border border-[#C9A227]/20",
  },
  lime: {
    icon: "text-[#A87B0A]",
    tile: "bg-[#B8860B]/10 border border-[#B8860B]/20",
    line: "bg-[#B8860B]",
    hoverBorder: "hover:border-[#B8860B]/50",
    badge: "text-[#A87B0A] bg-[#B8860B]/10 border border-[#B8860B]/20",
  },
  steel: {
    icon: "text-[#3A2F17]",
    tile: "bg-[#C9A227]/[0.08] border border-[#C9A227]/25",
    line: "bg-[#D9BC6A]",
    hoverBorder: "hover:border-[#C9A227]/60",
    badge: "text-[#4A3F28] bg-[#C9A227]/[0.08] border border-[#C9A227]/25",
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
  if (normalized.includes("javascript") || normalized === "js") return "bg-amber-400";
  if (normalized.includes("typescript") || normalized === "ts") return "bg-blue-400";
  if (normalized.includes("python") || normalized === "py") return "bg-emerald-400";
  if (normalized.includes("html")) return "bg-orange-500";
  if (normalized.includes("css")) return "bg-cyan-400";
  if (normalized.includes("java")) return "bg-red-400";
  if (normalized.includes("c++") || normalized.includes("cpp")) return "bg-indigo-400";
  if (normalized.includes("c")) return "bg-slate-400";
  if (normalized.includes("go")) return "bg-teal-400";
  if (normalized.includes("rust")) return "bg-amber-600";
  return "bg-[#C9A227]";
};

// ==========================================
// THEME STYLES & ANIMATIONS (white + gold)
// ==========================================

function ThemeStyles() {
  return (
    <style>{`
      .dg-gold { background-image: linear-gradient(110deg,#D4AF37,#F9E79F 30%,#D4AF37 55%,#C59B27 75%,#D4AF37); background-size: 250% auto; animation: dg-pan 4s linear infinite; }
      .dg-gold-text { background: linear-gradient(90deg,#8A6508,#C9A227,#E8C65A,#A87B0A,#8A6508); background-size: 200% auto; -webkit-background-clip: text; background-clip: text; color: transparent; animation: dg-pan 5s linear infinite; }
      .dg-in { animation: dg-in .7s cubic-bezier(.2,.8,.2,1) backwards; }
      .dg-stagger > * { animation: dg-in .6s cubic-bezier(.2,.8,.2,1) backwards; }
      .dg-stagger > :nth-child(2) { animation-delay: .08s; }
      .dg-stagger > :nth-child(3) { animation-delay: .16s; }
      .dg-stagger > :nth-child(4) { animation-delay: .24s; }
      .dg-stagger > :nth-child(5) { animation-delay: .32s; }
      .dg-stagger > :nth-child(n+6) { animation-delay: .4s; }
      .dg-lift { box-shadow: 0 8px 24px rgba(138,101,8,.07); transition: translate .25s, box-shadow .25s, border-color .25s; }
      .dg-lift:hover { translate: 0 -6px; box-shadow: 0 18px 36px rgba(138,101,8,.18); }
      .dg-shine { position: relative; overflow: hidden; }
      .dg-shine::after { content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 35%; pointer-events: none; background: linear-gradient(90deg,transparent,rgba(249,231,159,.45),transparent); transform: translateX(-150%) skewX(-20deg); animation: dg-sweep 6s ease-in-out infinite; }
      .dg-bar { position: relative; overflow: hidden; }
      .dg-bar::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg,transparent,rgba(255,255,255,.8),transparent); animation: dg-bar 2.2s linear infinite; }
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
          className="fixed inset-0 z-40 bg-[#3A2E14]/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#C9A227]/25 bg-white transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* SIDEBAR BRAND HEADER */}
        <div className="flex h-18 shrink-0 items-center justify-between border-b border-[#C9A227]/25 px-5">
          <Link
            to="/dashboard"
            className="group flex items-center gap-3"
            onClick={() => setOpen(false)}
          >
            <div className="flex h-9 w-9 items-center justify-center dg-gold rounded-xl shadow-[0_6px_18px_rgba(184,134,11,0.35)] transition duration-200 group-hover:scale-105">
              <Command size={18} className="text-[#2A1E05]" />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-base font-semibold tracking-tight text-[#241C0C]">
                code<span className="text-[#8A6508]">pilot</span>
              </span>
              <span className="rounded border border-[#C9A227]/25 bg-[#C9A227]/[0.08] px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-wider text-[#6B5F45]">
                v2.0
              </span>
            </div>
          </Link>

          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-[#6B5F45] transition duration-200 hover:bg-[#C9A227]/[0.08] hover:text-[#8A6508] lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* NAVIGATION GROUPS */}
        <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-5">
          {menuGroups.map((group) => (
            <div key={group.label} className="mb-6 last:mb-0">
              <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7A6C4C] font-mono">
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
                          ? "border border-[#C9A227]/30 bg-[#C9A227]/12 text-[#241C0C] shadow-sm shadow-[#8A6508]/10"
                          : "border border-transparent text-[#6B5F45] hover:border-[#C9A227]/60 hover:bg-[#C9A227]/[0.08] hover:text-[#8A6508]"
                      }`}
                    >
                      <Icon
                        size={15}
                        className={`transition duration-150 ${
                          active
                            ? "text-[#8A6508]"
                            : "text-[#6B5F45] group-hover:text-[#8A6508]"
                        }`}
                      />

                      <span>{item.label}</span>

                      {active && (
                        <span className="ml-auto flex h-1.5 w-1.5 rounded-full bg-[#B8860B] shadow-[0_0_8px_#B8860B]" />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* BOTTOM WORKSPACE ACTION & LOGOUT */}
        <div className="shrink-0 space-y-2 border-t border-[#C9A227]/25 p-3.5">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate("/workspace");
            }}
            className="group flex w-full items-center justify-between rounded-xl border border-[#C9A227]/25 bg-[#C9A227]/[0.08] px-3.5 py-2.5 text-xs font-medium text-[#4A3F28] transition duration-200 hover:border-[#C9A227]/40 hover:bg-[#C9A227]/10 hover:text-[#8A6508]"
          >
            <span className="flex items-center gap-2">
              <Terminal size={14} className="text-[#A87B0A]" />
              Quick Workspace
            </span>
            <ArrowUpRight
              size={14}
              className="text-[#7A6C4C] transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#8A6508]"
            />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-medium text-[#6B5F45] transition duration-150 hover:bg-red-500/10 hover:text-red-700"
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
      className="dg-pop absolute right-0 top-13 z-50 w-[min(380px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white shadow-2xl shadow-[#8A6508]/20 backdrop-blur-2xl"
    >
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-[#C9A227]/25 px-4 py-3.5">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#241C0C] font-mono">
            Notifications
          </h3>
          {unreadCount > 0 && (
            <span className="rounded-full bg-[#C9A227]/20 border border-[#C9A227]/30 px-2 py-0.5 text-[10px] font-semibold text-[#8A6508] font-mono">
              {unreadCount} new
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0 || actionLoading}
          className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B5F45] transition duration-150 hover:text-[#8A6508] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <CheckCheck size={13} />
          {actionLoading ? "Updating..." : "Mark all read"}
        </button>
      </div>

      {/* ERROR NOTICE */}
      {error && (
        <div
          role="alert"
          className="border-b border-red-500/20 bg-red-500/10 px-4 py-2 text-xs text-red-700"
        >
          {error}
        </div>
      )}

      {/* LIST */}
      <div className="max-h-[min(380px,55vh)] divide-y divide-[#C9A227]/25 overflow-y-auto">
        {loading && (
          <div className="flex items-center justify-center gap-2 p-8 text-xs text-[#7A6C4C]">
            <RefreshCw size={14} className="animate-spin text-[#8A6508]" />
            Loading updates...
          </div>
        )}

        {!loading && notifications.length === 0 && (
          <div className="flex flex-col items-center px-4 py-10 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#C9A227]/25 bg-[#C9A227]/[0.08]">
              <Bell size={18} className="text-[#7A6C4C]" />
            </div>
            <h4 className="mt-3 text-xs font-semibold text-[#241C0C]">
              No notifications yet
            </h4>
            <p className="mt-1 text-[11px] text-[#7A6C4C]">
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
                className={`group flex w-full gap-3 px-4 py-3 text-left transition duration-150 hover:bg-[#C9A227]/[0.08] ${
                  notification.isRead
                    ? "bg-transparent opacity-80"
                    : "bg-[#C9A227]/[0.05]"
                }`}
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    notification.isRead
                      ? "bg-[#C9A227]/[0.08] text-[#6B5F45]"
                      : "border border-[#C9A227]/30 bg-[#C9A227]/15 text-[#8A6508]"
                  }`}
                >
                  <Icon size={14} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h5
                      className={`text-xs leading-snug font-medium transition duration-150 ${
                        notification.isRead
                          ? "text-[#4A3F28]"
                          : "text-[#241C0C] font-semibold group-hover:text-[#8A6508]"
                      }`}
                    >
                      {notification.title}
                    </h5>

                    {!notification.isRead && (
                      <span
                        className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B8860B] shadow-[0_0_6px_#B8860B]"
                        aria-label="Unread item"
                      />
                    )}
                  </div>

                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#6B5F45]">
                    {notification.message}
                  </p>

                  <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-[#7A6C4C] font-mono">
                    <Clock size={11} />
                    <span>{formatUpdatedAt(notification.createdAt)}</span>
                  </div>
                </div>
              </button>
            );
          })}
      </div>

      {/* FOOTER */}
      <div className="flex items-center justify-between border-t border-[#C9A227]/25 bg-[#FBF6EA] p-3">
        <button
          type="button"
          onClick={onRefresh}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[#6B5F45] transition duration-150 hover:bg-[#C9A227]/[0.08] hover:text-[#8A6508]"
        >
          <RefreshCw size={12} />
          Refresh
        </button>

        <button
          type="button"
          onClick={onViewAll}
          className="flex items-center gap-1 dg-gold rounded-lg px-3 py-1.5 text-[11px] font-semibold text-[#2A1E05] transition duration-150 hover:brightness-105 shadow-[0_0_12px_rgba(184,134,11,0.3)]"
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
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-[#C9A227]/25 bg-[#FFFDF8]/85 px-4 backdrop-blur-xl md:px-8">
      {/* LEFT: MOBILE TOGGLE & BREADCRUMB */}
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          aria-label="Open mobile navigation"
          onClick={onOpenSidebar}
          className="rounded-lg p-1.5 text-[#6B5F45] transition duration-150 hover:bg-[#C9A227]/[0.08] hover:text-[#8A6508] lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#7A6C4C]">
            workspace
          </span>
          <span className="text-[#8C7D5A] font-mono">/</span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#3A2F17]">
              {activeMenu}
            </span>
            <span className="hidden sm:inline-flex h-1.5 w-1.5 rounded-full bg-[#B8860B] shadow-[0_0_6px_#B8860B]" />
          </div>
        </div>
      </div>

      {/* RIGHT: SEARCH, NOTIFICATIONS, PROFILE */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* RECENT PROJECTS SEARCH */}
        <div className="relative hidden md:block">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A6C4C]"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects..."
            className="w-56 rounded-xl border border-[#C9A227]/25 bg-white py-2 pl-8 pr-3 text-xs text-[#241C0C] placeholder-gray-500 outline-none transition duration-150 focus:border-[#C9A227] focus:ring-1 focus:ring-[#C9A227]/30"
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search query"
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A6C4C] hover:text-[#8A6508]"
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
                ? "border-[#C9A227] bg-[#C9A227]/15 text-[#241C0C]"
                : "border-[#C9A227]/25 bg-white text-[#6B5F45] hover:border-[#C9A227]/60 hover:text-[#8A6508]"
            }`}
          >
            <Bell size={16} className={unreadCount > 0 ? "dg-bell" : ""} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#8A6508] px-1 text-[9px] font-bold text-white shadow-[0_0_8px_rgba(184,134,11,0.7)] font-mono">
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
                ? "border-[#C9A227] bg-[#C9A227]/15 text-[#241C0C]"
                : "border-[#C9A227]/40 bg-[#C9A227]/15 text-[#241C0C] hover:border-[#C9A227]"
            }`}
          >
            <span className="flex h-6.5 w-6.5 items-center justify-center rounded-lg bg-[#C9A227]/20 shadow-[0_0_12px_rgba(184,134,11,0.25)]">
              {profileLoading ? "…" : avatarInitial}
            </span>
            <ChevronDown
              size={12}
              className={`hidden text-[#7A6C4C] transition-transform sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <div className="dg-pop absolute right-0 top-13 z-50 w-[min(300px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white shadow-2xl shadow-[#8A6508]/20">
              <div className="border-b border-[#C9A227]/25 bg-[#FBF6EA] px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C9A227]/40 bg-[#C9A227]/20 text-base font-bold text-[#241C0C]">
                    {profileLoading ? "…" : avatarInitial}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#241C0C]">
                      {profileLoading
                        ? "Loading profile..."
                        : profile?.fullName?.trim() || "Developer"}
                    </p>
                    <p className="mt-1 truncate text-[11px] text-[#6B5F45]">
                      {profileLoading
                        ? "Please wait"
                        : profile?.email || "Email unavailable"}
                    </p>
                  </div>
                </div>

                {profile?.isVerified !== undefined && (
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#C9A227]/25 bg-white px-2 py-1 text-[10px] font-medium text-[#7A6C4C]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        profile.isVerified ? "bg-green-500" : "bg-amber-500"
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
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#4A3F28] transition hover:bg-[#C9A227]/10 hover:text-[#8A6508]"
                >
                  <Bell size={15} />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="ml-auto rounded-full bg-[#C9A227]/20 px-2 py-0.5 text-[10px] font-bold text-[#8A6508]">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onViewSettings}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#4A3F28] transition hover:bg-[#C9A227]/10 hover:text-[#8A6508]"
                >
                  <Settings size={15} />
                  Profile settings
                </button>
              </div>

              <div className="border-t border-[#C9A227]/25 p-2">
                <button
                  type="button"
                  onClick={onLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#6B5F45] transition hover:bg-red-500/10 hover:text-red-700"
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
    <section className="dg-in dg-shine relative mb-8 overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-gradient-to-b from-white to-[#FBEFC9] p-6 md:p-8">
      {/* SUBTLE BACKGROUND GLOW */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#C9A227]/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-[#B8860B]/5 blur-3xl" />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {[220, 340].map((size, i) => (
          <div
            key={size}
            className="dg-ring absolute rounded-full border border-[#C9A227]/20"
            style={{ width: size, height: size, right: 60 - size / 2, top: `calc(50% - ${size / 2}px)`, animationDirection: i ? "reverse" : "normal" }}
          >
            <span className="dg-gold absolute -top-1.5 left-1/2 h-3 w-3 rounded-full" />
          </div>
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <span
            key={i}
            className="dg-spark absolute text-[#C9A227]"
            style={{ left: `${(i * 37 + 7) % 100}%`, top: `${55 + ((i * 23) % 40)}%`, fontSize: 8 + (i % 4) * 3, animationDelay: `${(i % 7) * 0.9}s` }}
          >
            ✦
          </span>
        ))}
      </div>

      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#B8860B]/30 bg-[#B8860B]/10 px-3 py-1 text-[10px] font-semibold tracking-wider text-[#A87B0A] font-mono">
            <Sparkles size={12} className="animate-pulse" />
            <span>DEVELOPER COMMAND CENTER</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#241C0C] md:text-3xl lg:text-4xl">
            Welcome back,{" "}
            <span className="dg-gold-text">{profileLoading ? "Developer" : displayName}</span>
            <span className="text-[#8A6508]">.</span>
          </h1>

          <p className="mt-2 text-xs leading-relaxed text-[#6B5F45] sm:text-sm">
            What would you like to build today? Choose an AI agent or resume your coding workspace.
          </p>

          {profile?.email && (
            <p className="mt-2 text-[11px] font-mono text-[#7A6C4C]">
              Signed in as <span className="text-[#4A3F28]">{profile.email}</span>
            </p>
          )}

          {profileError && (
            <div
              role="alert"
              className="mt-3 inline-block rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-700"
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
            className="group flex items-center justify-center gap-2 dg-gold dg-shine rounded-xl px-5 py-3 text-xs font-semibold text-[#2A1E05] shadow-[0_10px_24px_rgba(184,134,11,0.35)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(184,134,11,0.45)]"
          >
            <Plus size={15} />
            New Project
          </button>

          <button
            type="button"
            onClick={onViewProjects}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#C9A227]/25 bg-[#C9A227]/[0.08] px-5 py-3 text-xs font-medium text-[#4A3F28] transition duration-200 hover:border-[#C9A227]/60 hover:bg-[#C9A227]/[0.08] hover:text-[#8A6508]"
          >
            <FolderOpen size={15} />
            All Projects
            <ChevronRight size={14} className="text-[#7A6C4C]" />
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
      iconColor: "text-[#8A6508]",
      pill: "Registry",
      barColor: "bg-[#C9A227]",
      barWidth: total > 0 ? "100%" : "0%",
    },
    {
      title: "In Progress",
      value: loading ? "—" : inProgress,
      subtext: `${inProgressRate}% of active codebase`,
      icon: Activity,
      iconColor: "text-[#A87B0A]",
      pill: "Active",
      barColor: "bg-[#E3C35A]",
      barWidth: `${inProgressRate}%`,
    },
    {
      title: "Completed",
      value: loading ? "—" : completed,
      subtext: `${completionRate}% overall completion`,
      icon: Code2,
      iconColor: "text-[#A87B0A]",
      pill: "Shipped",
      barColor: "bg-[#B8860B]",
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
            className="dg-lift group relative overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#6B5F45]">
                {item.title}
              </span>

              <div className="flex items-center gap-2">
                <span className="rounded border border-[#C9A227]/25 bg-[#C9A227]/[0.08] px-2 py-0.5 text-[9px] font-mono text-[#6B5F45]">
                  {item.pill}
                </span>
                <Icon size={16} className={item.iconColor} />
              </div>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight text-[#241C0C] tabular-nums">
                <CountUp value={item.value} />
              </p>
            </div>

            {/* PROGRESS METER */}
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#C9A227]/[0.08]">
              <div
                className={`dg-bar h-full rounded-full transition-all duration-700 ease-out ${item.barColor}`}
                style={{ width: item.barWidth }}
              />
            </div>

            <p className="mt-2 text-[11px] text-[#7A6C4C] font-mono">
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
      accent: "text-[#8A6508]",
    },
    {
      title: "Bugs Fixed",
      value: loading ? "—" : stats.bugsFixed,
      icon: Bug,
      accent: "text-[#A87B0A]",
    },
    {
      title: "Code Explained",
      value: loading ? "—" : stats.codeExplained,
      icon: BookOpen,
      accent: "text-[#9A5B13]",
    },
    {
      title: "Code Optimized",
      value: loading ? "—" : stats.codeOptimized,
      icon: Zap,
      accent: "text-[#B45309]",
    },
    {
      title: "Code Reviewed",
      value: loading ? "—" : stats.codeReviewed,
      icon: Search,
      accent: "text-[#7C6F2B]",
    },
  ];

  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[11px] font-mono uppercase tracking-wider text-[#7A6C4C]">
          AI Engine Telemetry
        </h2>
        <span className="text-[10px] font-mono text-[#8C7D5A]">
          5 Core Pipelines
        </span>
      </div>

      <div className="dg-stagger grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {metricItems.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="dg-lift rounded-xl border border-[#C9A227]/25 bg-white/80 px-4 py-3"
            >
              <div className="flex items-center justify-between text-[#6B5F45]">
                <span className="truncate text-[11px] font-medium">
                  {item.title}
                </span>
                <Icon size={13} className={item.accent} />
              </div>

              <p className="mt-2 text-xl font-bold tracking-tight text-[#241C0C] tabular-nums">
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
          <h2 className="text-sm font-semibold tracking-tight text-[#241C0C]">
            Developer Command Tools
          </h2>
          <p className="mt-0.5 text-xs text-[#7A6C4C]">
            Select a specialized AI workflow or launch your execution workspace
          </p>
        </div>

        <span className="hidden text-[10px] font-mono uppercase tracking-wider text-[#8C7D5A] sm:block">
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
              className={`dg-lift dg-shine group relative overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white p-5 text-left ${accent.hoverBorder}`}
            >
              <span
                className={`absolute inset-x-0 top-0 h-0.5 ${accent.line}`}
              />

              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#7A6C4C]">
                  {action.kicker}
                </span>

                <ArrowUpRight
                  size={15}
                  className="text-[#8C7D5A] transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#8A6508]"
                />
              </div>

              <div className={`dg-float mt-4 flex h-10 w-10 items-center justify-center rounded-xl ${accent.tile}`}>
                <Icon size={18} className={accent.icon} />
              </div>

              <h3 className="mt-3.5 text-sm font-semibold text-[#241C0C] group-hover:text-[#8A6508]">
                {action.title}
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-[#6B5F45]">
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
    <section className="mb-8 overflow-hidden rounded-2xl border border-[#C9A227]/30 bg-gradient-to-br from-white via-[#FFFDF8] to-[#FFF7DF]">
      <div className="grid gap-6 p-5 md:grid-cols-[1fr_1.2fr] md:items-center md:p-7">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C9A227]/25 bg-[#C9A227]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A6508]">
            <GitBranch size={13} />
            AI workflow studio
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[#241C0C] sm:text-2xl">
            Make complex topics easy to follow.
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#6B5F45]">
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
            className="w-full resize-y rounded-xl border border-[#C9A227]/30 bg-white px-4 py-3 text-sm text-[#241C0C] outline-none transition focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/20"
          />
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p className="text-xs text-[#7A6C4C]">
              AI explains each step in plain language.
            </p>
            <button
              type="submit"
              disabled={!topic.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C9A227] px-4 py-2.5 text-sm font-semibold text-[#241C0C] transition hover:bg-[#D9BC6A] disabled:cursor-not-allowed disabled:opacity-50"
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
    <div className="dg-in rounded-2xl border border-[#C9A227]/25 bg-white shadow-lg shadow-[#8A6508]/5">
      {/* CONSOLE HEADER */}
      <div className="flex flex-col gap-3.5 border-b border-[#C9A227]/25 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-[#241C0C]">
              Recent Projects
            </h2>
            <span className="rounded bg-[#C9A227]/[0.08] px-1.5 py-0.5 text-[10px] font-mono text-[#6B5F45]">
              {projects.length}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#7A6C4C]">
            Continue working on your latest codebases
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {/* MOBILE SEARCH */}
          <div className="relative md:hidden">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A6C4C]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter..."
              className="w-full rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] py-2 pl-8 pr-3 text-xs text-[#241C0C] placeholder-gray-500 outline-none focus:border-[#C9A227]"
            />
          </div>

          <button
            type="button"
            onClick={() => onNavigate("/projects")}
            className="flex items-center gap-1 text-xs font-medium text-[#8A6508] transition duration-150 hover:text-[#A87B0A]"
          >
            View all
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* PROJECTS LIST */}
      <div className="divide-y divide-[#C9A227]/25">
        {loading && (
          <div className="flex items-center justify-center gap-2 p-8 text-xs text-[#7A6C4C]">
            <RefreshCw size={14} className="animate-spin text-[#8A6508]" />
            Loading projects...
          </div>
        )}

        {!loading && error && (
          <div className="p-6">
            <p role="alert" className="text-xs text-red-700">
              {error}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 text-xs font-semibold text-[#8A6508] hover:text-[#A87B0A]"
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
                className="dg-in group flex flex-col justify-between gap-3 px-5 py-3.5 transition-all hover:pl-7 duration-200 hover:bg-[#C9A227]/[0.08] sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C9A227]/25 bg-[#C9A227]/[0.08]">
                    <Code2 size={18} className="text-[#4A3F28]" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-xs font-semibold text-[#241C0C] group-hover:text-[#8A6508]">
                      {project.name}
                    </h3>

                    <div className="mt-1 flex items-center gap-2 text-[11px] text-[#7A6C4C] font-mono">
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
                        ? "border border-green-600/25 bg-green-50 text-green-700"
                        : project.status === "Archived"
                        ? "border border-[#C9A227]/25 bg-[#C9A227]/[0.08] text-[#6B5F45]"
                        : "border border-[#C9A227]/40 bg-[#FFF6D8] text-[#8A6508]"
                    }`}
                  >
                    {project.status || "In progress"}
                  </span>

                  <button
                    type="button"
                    onClick={() => onNavigate("/workspace")}
                    className="rounded-lg p-1 text-[#7A6C4C] transition duration-150 hover:bg-[#C9A227]/[0.08] hover:text-[#8A6508]"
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
            <p className="text-xs text-[#7A6C4C]">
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
    <div className="dg-in rounded-2xl border border-[#C9A227]/25 bg-white shadow-lg shadow-[#8A6508]/5">
      {/* TIMELINE HEADER */}
      <div className="flex items-center justify-between border-b border-[#C9A227]/25 p-5">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[#241C0C]">
            Activity Stream
          </h2>
          <p className="mt-0.5 text-xs text-[#7A6C4C]">
            Recorded workspace events
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("/history")}
          className="flex items-center gap-1 text-xs font-medium text-[#8A6508] transition duration-150 hover:text-[#A87B0A]"
        >
          View history
          <ChevronRight size={14} />
        </button>
      </div>

      {/* TIMELINE BODY */}
      <div className="p-5">
        {loading && (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#7A6C4C]">
            <RefreshCw size={14} className="animate-spin text-[#8A6508]" />
            Loading timeline...
          </div>
        )}

        {!loading && error && (
          <div>
            <p role="alert" className="text-xs text-red-700">
              {error}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 text-xs font-semibold text-[#8A6508] hover:text-[#A87B0A]"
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
                    <span className="absolute left-[15px] top-8 h-[calc(100%-8px)] w-px bg-[#C9A227]/[0.08]" />
                  )}

                  <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#C9A227]/30 bg-[#C9A227]/10 text-[#8A6508]">
                    <Icon size={14} />
                  </div>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <h4 className="text-xs font-semibold text-[#241C0C]">
                      {activity.title}
                    </h4>

                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#6B5F45]">
                      {activity.description || "Workspace activity recorded"}
                    </p>

                    {activity.project?.name && (
                      <p className="mt-1 text-[10px] font-mono text-[#7A6C4C]">
                        Project: <span className="text-[#6B5F45]">{activity.project.name}</span>
                      </p>
                    )}

                    <p className="mt-1.5 text-[10px] font-mono text-[#8C7D5A]">
                      {formatUpdatedAt(activity.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}

            {activities.length === 0 && (
              <div className="flex flex-col items-center py-8 text-center">
                <Activity size={24} className="text-[#8C7D5A]" />
                <h4 className="mt-3 text-xs font-semibold text-[#241C0C]">
                  No activity recorded
                </h4>
                <p className="mt-1 text-[11px] text-[#7A6C4C]">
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
    <div className="dg-root min-h-screen bg-[#FFFDF8] text-[#241C0C] antialiased">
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
          <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#C9A227]/25 pt-6 text-[11px] font-mono text-[#7A6C4C] sm:flex-row">
            <div className="flex items-center gap-2">
              <span className="flex h-1.5 w-1.5 rounded-full bg-[#B8860B]" />
              <span>CODEPILOT COMMAND CENTER // 2026</span>
            </div>

            <p className="text-[#8C7D5A]">
              AI-Powered Developer Cockpit
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}