export default function PositionBadge({ pos }: { pos: string | null }) {
  if (!pos) {
    return (
      <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        -
      </span>
    );
  }

  const primary = pos.toUpperCase().split(/[\s,]+/)[0];
  let colorClass =
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200";

  if (primary === "GK") {
    colorClass =
      "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300";
  } else if (primary === "DF") {
    colorClass =
      "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300";
  } else if (primary === "MF") {
    colorClass =
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300";
  } else if (primary === "FW") {
    colorClass =
      "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300";
  }

  return (
    <span
      className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ${colorClass}`}
    >
      {pos}
    </span>
  );
}
