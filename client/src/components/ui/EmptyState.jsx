import { Inbox } from "lucide-react";

function EmptyState({
  icon: Icon = Inbox,
  title = "No data found",
  description = "There is nothing to display yet.",
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-4 rounded-full bg-indigo-50 p-4">
        <Icon size={32} className="text-primary" />
      </div>

      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>

      <p className="mt-2 max-w-sm text-sm text-slate-500">{description}</p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;
