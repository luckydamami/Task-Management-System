import { useId } from "react";
import { ChevronDown } from "lucide-react";

function Select({ label, error, id, children, className = "", ...props }) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const errorId = `${selectId}-error`;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-semibold text-text-primary"
        >
          {label}
          {props.required && <span className="ml-1 text-danger-text">*</span>}
        </label>
      )}

      <div className="relative">
        <select
          {...props}
          id={selectId}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [props["aria-describedby"], error && errorId]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className={`
            w-full min-h-11 appearance-none
            rounded-xl border bg-input
            px-3.5 py-2.5 pr-10
            text-sm text-text-primary outline-none
            motion-safe:transition-all motion-safe:duration-200 focus:ring-2
            disabled:cursor-not-allowed disabled:bg-surface-hover disabled:text-neutral-text disabled:opacity-100
            ${
              error
                ? "border-danger-text focus:ring-danger-text"
                : "border-control-border focus:border-focus-ring focus:ring-focus-ring"
            }
            ${className}
          `}
        >
          {children}
        </select>

        <ChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary"
        />
      </div>

      {error && (
        <p id={errorId} className="text-xs font-medium text-danger-text">
          {error}
        </p>
      )}
    </div>
  );
}

export default Select;
