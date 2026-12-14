import { LoaderCircle } from "lucide-react";

function Spinner({ size = 24, label = "Loading...", className = "" }) {
  return (
    <div
      role="status"
      className={`
        flex flex-col items-center justify-center gap-2
        ${className}
      `}
    >
      <LoaderCircle
        size={size}
        aria-hidden="true"
        className="animate-spin text-primary"
      />

      <span className="text-sm text-slate-500">{label}</span>
    </div>
  );
}

export default Spinner;
