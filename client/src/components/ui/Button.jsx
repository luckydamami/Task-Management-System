import { LoaderCircle } from "lucide-react";

const variants = {
  primary: "bg-primary text-white hover:bg-primary-hover shadow-sm",
  secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200",
  outline:
    "border border-border bg-surface text-text-primary hover:bg-slate-50",
  danger: "bg-danger text-white hover:bg-red-700",
  ghost: "text-text-secondary hover:bg-slate-100",
  accent: "bg-secondary text-slate-950 hover:bg-secondary-hover",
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
        transition-all duration-200
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-primary
        active:scale-[0.98]
        disabled:opacity-50
        disabled:active:scale-100
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${className}
      `}
    >
      {loading && <LoaderCircle size={16} className="animate-spin" />}

      {children}
    </button>
  );
}

export default Button;
