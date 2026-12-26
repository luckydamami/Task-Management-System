import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

const sizes = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={`
        fixed inset-0 m-auto
        w-[calc(100%-2rem)]
        ${sizes[size] || sizes.md}
        max-h-[90dvh] overflow-y-auto
        rounded-2xl border border-border
        bg-surface p-0 text-text-primary
        shadow-2xl
        backdrop:bg-modal-overlay
        backdrop:backdrop-blur-sm
      `}
    >
      {/* Modal Header */}
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-surface px-5 py-4 sm:px-6">
        <div className="min-w-0 wrap-anywhere">
          <h2 id={titleId} className="text-lg font-bold tracking-tight">
            {title}
          </h2>

          {description && (
            <p id={descriptionId} className="mt-1 text-sm text-text-secondary">
              {description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="shrink-0 rounded-xl p-2 text-text-secondary motion-safe:transition-colors hover:bg-surface-hover hover:text-text-primary focus-visible:outline-2 focus-visible:outline-focus-ring"
        >
          <X size={20} />
        </button>
      </div>

      {/* Modal Body */}
      <div className="p-5 sm:p-6">{children}</div>

      {/* Optional Footer */}
      {footer && (
        <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t border-border bg-surface px-5 py-4 sm:px-6">
          {footer}
        </div>
      )}
    </dialog>
  );
}

export default Modal;
