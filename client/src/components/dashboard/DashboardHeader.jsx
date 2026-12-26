import { CalendarDays, Sparkles } from "lucide-react";

function DashboardHeader({ user }) {
  const firstName = user?.name?.trim().split(/\s+/)[0] || "User";

  const currentDate = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-indigo-700 via-primary to-indigo-900 p-6 text-white sm:p-8">
      {/* Decorative Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-24 -z-10 size-72 rounded-full bg-white/10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-24 -z-10 size-64 rounded-full bg-secondary/20"
      />

      {/* Top Section */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-teal-300" />

          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-100">
            Your Workspace
          </span>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-medium sm:text-sm">
          <CalendarDays size={16} />
          {currentDate}
        </div>
      </div>

      {/* Welcome Content */}
      <div className="mt-6">
        <h1 className="break-words text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
          Welcome back, {firstName}!
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-indigo-100">
          Here's what's happening with your workspace today. Stay organized,
          collaborate and keep your projects moving.
        </p>
      </div>
    </header>
  );
}

export default DashboardHeader;
