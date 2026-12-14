import Card from "../ui/Card.jsx";

const variants = {
  primary: "bg-indigo-50 text-indigo-600",
  info: "bg-blue-50 text-blue-600",
  success: "bg-green-50 text-green-600",
  danger: "bg-red-50 text-red-600",
};

function StatCard({
  title,
  value,
  icon: Icon,
  variant = "primary",
  description,
}) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">{value}</h2>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
            variants[variant] || variants.primary
          }`}
        >
          <Icon size={24} />
        </div>
      </div>

      {description && (
        <p className="mt-4 text-xs text-slate-500">{description}</p>
      )}
    </Card>
  );
}

export default StatCard;
