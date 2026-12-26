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

          {props.required && <span className="ml-1 text-danger">*</span>}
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
            bg-surface px-3.5 py-2.5
            text-sm text-text-primary outline-none
            placeholder:text-slate-400
            transition-all duration-200
            focus:ring-4
            disabled:cursor-not-allowed
            disabled:bg-slate-100 disabled:opacity-60
            ${
              error
                ? "border-danger focus:ring-red-100"
                : "border-border focus:border-primary focus:ring-primary/10"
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
        <p id={errorId} className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default Input;
