const variants = {
  default: "bg-slate-100 text-slate-700",
  primary: "bg-indigo-50 text-indigo-700",
  success: "bg-green-50 text-green-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-red-50 text-red-700",
  info: "bg-blue-50 text-blue-700",
  purple: "bg-purple-50 text-purple-700",
  accent: "bg-teal-50 text-teal-700",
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
