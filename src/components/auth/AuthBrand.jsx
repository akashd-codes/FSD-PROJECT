
import { Code2, Sparkles } from "lucide-react";

export default function AuthBrand({ theme = "default" }) {
  const isGold = theme === "gold";

  return (
    <div className="flex flex-col items-center text-center">
      <div
        className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${
          isGold
            ? "bg-gradient-to-br from-[#F3D675] to-[#B8860B] shadow-lg shadow-[#B8860B]/30"
            : "bg-[#245BFF] shadow-lg shadow-blue-600/20"
        }`}
      >
        <Code2 size={29} className="text-white" />
      </div>

      <h1
        className={`text-3xl font-extrabold tracking-tight ${
          isGold ? "text-[#241C0C]" : "text-white"
        }`}
      >
        code
        <span className={isGold ? "text-[#8A6508]" : "text-[#245BFF]"}>
          pilot
        </span>
      </h1>

      <div
        className={`mt-3 flex items-center gap-2 text-xs ${
          isGold ? "text-[#6B5F45]" : "text-gray-500"
        }`}
      >
        <Sparkles
          size={14}
          className={isGold ? "text-[#B8860B]" : "text-[#B6FF39]"}
        />
        Your intelligent coding companion
      </div>
    </div>
  );
}
