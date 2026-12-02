import { Loader2, Sprout } from "lucide-react";

export function PageLoader({
  label = "Loading...",
  compact = false,
}: {
  label?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`grid place-items-center px-4 ${
        compact ? "min-h-[280px] py-10" : "min-h-[65vh] py-16"
      }`}
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="relative grid h-16 w-16 place-items-center rounded-2xl bg-green-50 text-green-700">
          <Sprout size={26} />
          <Loader2
            size={68}
            className="absolute animate-spin text-green-600/50"
          />
        </span>
        <p className="text-sm font-bold text-slate-600">{label}</p>
      </div>
    </div>
  );
}
