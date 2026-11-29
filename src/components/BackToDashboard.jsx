import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function BackToDashboard({ compact = false }) {
  return (
    <Link
      to="/dashboard"
      aria-label="Back to dashboard"
      title="Back to dashboard"
      className="group inline-flex w-fit items-center gap-2 rounded-lg border border-[#C9A227]/35 bg-white px-3 py-2 text-sm font-medium text-[#4A3F28] shadow-sm shadow-[#8A6508]/10 transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227] hover:bg-[#FFFAEC] hover:text-[#8A6508] hover:shadow-md hover:shadow-[#8A6508]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] motion-reduce:transform-none motion-reduce:transition-none"
    >
      <ArrowLeft
        size={16}
        className="transition-transform duration-300 group-hover:-translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
      />
      <span className={compact ? "hidden sm:inline" : undefined}>
        Back to dashboard
      </span>
    </Link>
  );
}