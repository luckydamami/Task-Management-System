import { useId } from "react";

function Textarea({ label, error, id, rows = 4, className = "", ...props }) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const errorId = `${textareaId}-error`;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-semibold text-text-primary"
        >
          {label}
          {props.required && <span className="ml-1 text-danger">*</span>}
        </label>
      )}

      <textarea
        {...props}
        id={textareaId}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={
          [props["aria-describedby"], error && errorId]
            .filter(Boolean)
            .join(" ") || undefined
        }
        className={`
          w-full resize-y rounded-xl border
          bg-surface px-3.5 py-2.5
          text-sm text-text-primary outline-none
          placeholder:text-slate-400
          transition-all duration-200 focus:ring-4
          disabled:cursor-not-allowed disabled:opacity-60
          ${
            error
              ? "border-danger focus:ring-red-100"
              : "border-border focus:border-primary focus:ring-primary/10"
          }
          ${className}
        `}
      />

      {error && (
        <p id={errorId} className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default Textarea;
