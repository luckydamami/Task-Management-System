import { LoaderCircle } from "lucide-react";

function Spinner({
  size = 24,
  label = "Loading...",
  className = "",
  vertical = false,
}) {
  return (
    <div
      role="status"
      className={`
        inline-flex items-center justify-center gap-3
        ${vertical ? "flex-col" : "flex-row"}
        ${className}
      `}
    >
      <LoaderCircle
        size={size === "lg" ? 24 : size}
        aria-hidden="true"
        className="shrink-0 text-primary-text motion-safe:animate-spin"
      />

      <span className="text-sm font-medium text-text-secondary">{label}</span>
    </div>
  );
}

export default Spinner;
