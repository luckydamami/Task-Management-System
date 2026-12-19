import { LoaderCircle } from "lucide-react";

function Spinner({ size = 24, label = "Loading...", className = "" }) {
  return (
    <div
      role="status"
      className={`
        inline-flex items-center justify-center gap-2
        ${className}
      `}
    >
      <LoaderCircle
        size={size === "lg" ? 24 : size}
        aria-hidden="true"
        className="shrink-0 text-primary motion-safe:animate-spin"
      />

      <span className="text-sm text-slate-500">{label}</span>
    </div>
  );
}

export default Spinner;
