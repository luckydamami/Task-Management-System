const variants = {
  default: "bg-surface-hover text-neutral-text",
  primary: "bg-primary/8 text-primary-text",
  success: "bg-success-bg text-success-text",
  warning: "bg-warning-bg text-warning-text",
  danger: "bg-danger-bg text-danger-text",
  info: "bg-info-bg text-info-text",
  purple: "bg-purple-text/8 text-purple-text",
  accent: "bg-secondary/8 text-secondary-text",
};

function Badge({ children, variant = "default", className = "", dot = false }) {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        rounded-full px-2.5 py-1
        text-xs font-semibold whitespace-nowrap
        ${variants[variant] || variants.default}
        ${className}
      `}
    >
      {dot && (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      )}

      {children}
    </span>
  );
}

export default Badge;
