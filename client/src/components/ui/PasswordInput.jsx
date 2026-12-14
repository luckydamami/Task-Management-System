import { useId } from "react";

function Input({
  label,
  error,
  id,
  type = "text",
  className = "",
  endAdornment,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <input
          {...props}
          id={inputId}
          type={type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : props["aria-describedby"]}
          className={`
            w-full rounded-lg border bg-white
            px-3 py-2.5 text-sm outline-none
            placeholder:text-slate-400
            transition-colors focus:ring-2
            disabled:bg-slate-100
            ${
              error
                ? "border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-primary focus:ring-indigo-100"
            }
            ${endAdornment ? "pr-11" : ""}
            ${className}
          `}
        />

        {endAdornment && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {endAdornment}
          </div>
        )}
      </div>

      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default Input;
