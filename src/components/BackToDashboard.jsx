import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function BackToDashboard({ compact = false }) {
  return (
    <Link
      to="/dashboard"
      aria-label="Back to dashboard"
      title="Back to dashboard"
      className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-[#101216] px-3 py-2 text-sm text-gray-300 transition hover:border-[#245BFF]/50 hover:text-white"
    >
      <ArrowLeft size={16} />
      <span className={compact ? "hidden sm:inline" : undefined}>
        Back to dashboard
      </span>
    </Link>
  );
}
