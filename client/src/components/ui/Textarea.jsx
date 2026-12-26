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
          {props.required && <span className="ml-1 text-danger-text">*</span>}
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
          bg-input px-3.5 py-2.5
          text-sm text-text-primary outline-none
          placeholder:text-placeholder
          motion-safe:transition-all motion-safe:duration-200 focus:ring-2
          disabled:cursor-not-allowed disabled:bg-surface-hover disabled:text-neutral-text disabled:opacity-100
          ${
            error
              ? "border-danger-text focus:ring-danger-text"
              : "border-control-border focus:border-focus-ring focus:ring-focus-ring"
          }
          ${className}
        `}
      />

      {error && (
        <p id={errorId} className="text-xs font-medium text-danger-text">
          {error}
        </p>
      )}
    </div>
  );
}

export default Textarea;
