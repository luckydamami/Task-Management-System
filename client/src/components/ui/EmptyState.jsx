import { Inbox } from "lucide-react";

function EmptyState({
  icon: Icon = Inbox,
  title = "No data found",
  description = "There is nothing to display yet.",
  action,
  className = "",
}) {
  return (
    <div
      className={`
        flex flex-col items-center justify-center
        px-4 py-14 text-center
        ${className}
      `}
    >
      <div className="mb-5 flex size-20 items-center justify-center rounded-2xl bg-primary/10">
        <Icon size={34} aria-hidden="true" className="text-primary-text" />
      </div>

      <h3 className="text-lg font-bold text-text-primary">{title}</h3>

      <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">
        {description}
      </p>

      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export default EmptyState;
