import Card from "../ui/Card.jsx";

const variants = {
  primary: {
    icon: "bg-primary/10 text-primary-text",
    accent: "bg-primary",
    hover: "hover:bg-primary/8 hover:border-primary-text/30",
  },
  info: {
    icon: "bg-secondary/10 text-secondary-text",
    accent: "bg-secondary",
    hover: "hover:bg-secondary/8 hover:border-secondary-text/30",
  },
  success: {
    icon: "bg-success/10 text-success-text",
    accent: "bg-success",
    hover: "hover:bg-success/8 hover:border-success-text/30",
  },
  danger: {
    icon: "bg-danger/10 text-danger-text",
    accent: "bg-danger",
    hover: "hover:bg-danger/8 hover:border-danger-text/30",
  },
};

function StatCard({
  title,
  value,
  icon: Icon,
  variant = "primary",
  description,
}) {
  const styles = variants[variant] || variants.primary;

  return (
    <Card
      className={`
        group relative h-full overflow-hidden
        motion-safe:duration-300 ease-out
        motion-safe:hover:-translate-y-1
        hover:shadow-md
        ${styles.hover}
      `}
    >
      {/* Accent Indicator */}
      <div
        aria-hidden="true"
        className={`
          absolute inset-y-0 left-0 w-1
          motion-safe:transition-opacity motion-safe:duration-300
          group-hover:opacity-0
          ${styles.accent}
        `}
      />

      {/* Card Header */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-text-secondary group-hover:text-neutral-text">{title}</p>

        {/* Animated Icon */}
        <div
          className={`
            flex size-12 shrink-0 items-center
            justify-center rounded-xl
            motion-safe:transition-transform motion-safe:duration-300 ease-out
            motion-safe:group-hover:scale-110
            motion-safe:group-hover:-rotate-6
            ${styles.icon}
          `}
        >
          <Icon size={23} strokeWidth={2} aria-hidden="true" />
        </div>
      </div>

      {/* Statistics Value */}
      <div className="mt-3">
        <h2 className="text-3xl font-extrabold tracking-tight text-text-primary tabular-nums">
          {value ?? 0}
        </h2>
      </div>

      {/* Description */}
      {description && (
        <div className="mt-4 border-t border-border pt-3">
          <p className="text-xs font-medium text-text-secondary group-hover:text-neutral-text">
            {description}
          </p>
        </div>
      )}
    </Card>
  );
}

export default StatCard;
