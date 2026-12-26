import { useId } from "react";

function Input({
  label,
  error,
  id,
  type = "text",
  className = "",
  startAdornment,
  endAdornment,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-semibold text-text-primary"
        >
          {label}

          {props.required && <span className="ml-1 text-danger-text">*</span>}
        </label>
      )}

      <div className="relative">
        {startAdornment && (
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-secondary">
            {startAdornment}
          </div>
        )}

        <input
          {...props}
          id={inputId}
          type={type}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [props["aria-describedby"], error && errorId]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className={`
            w-full min-h-11 rounded-xl border
            bg-input px-3.5 py-2.5
            text-sm text-text-primary outline-none
            placeholder:text-placeholder
            motion-safe:transition-all motion-safe:duration-200
            focus:ring-2
            disabled:cursor-not-allowed
            disabled:bg-surface-hover disabled:text-neutral-text disabled:opacity-100
            ${
              error
                ? "border-danger-text focus:ring-danger-text"
                : "border-control-border focus:border-focus-ring focus:ring-focus-ring"
            }
            ${startAdornment ? "pl-11" : ""}
            ${endAdornment ? "pr-11" : ""}
            ${className}
          `}
        />

        {endAdornment && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-text-secondary">
            {endAdornment}
          </div>
        )}
      </div>

      {error && (
        <p id={errorId} className="text-xs font-medium text-danger-text">
          {error}
        </p>
      )}
    </div>
  );
}

export default Input;
