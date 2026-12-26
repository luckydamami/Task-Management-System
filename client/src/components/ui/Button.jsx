import { LoaderCircle } from "lucide-react";

const variants = {
  primary: "bg-primary text-white enabled:hover:bg-primary-hover shadow-sm",
  secondary: "bg-surface-hover text-neutral-text enabled:hover:bg-border",
  outline:
    "border border-border bg-surface text-text-primary enabled:hover:bg-background",
  danger: "bg-danger text-white enabled:hover:bg-red-700",
  ghost:
    "text-text-secondary enabled:hover:bg-surface-hover enabled:hover:text-text-primary",
  accent: "bg-secondary text-slate-950 enabled:hover:bg-secondary-hover",
};

const sizes = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-xl font-semibold whitespace-nowrap
        motion-safe:transition-all motion-safe:duration-200
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-focus-ring
        motion-safe:enabled:active:scale-[0.98]
        disabled:bg-background disabled:text-text-secondary disabled:shadow-none
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${className}
      `}
    >
      {loading && <LoaderCircle size={16} className="motion-safe:animate-spin" />}

      {children}
    </button>
  );
}

export default Button;
