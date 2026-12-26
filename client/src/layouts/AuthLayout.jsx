import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import {
  CheckCircle2,
  FolderKanban,
  Users,
  ChartNoAxesCombined,
} from "lucide-react";

import Brand from "../components/common/Brand.jsx";
import Spinner from "../components/ui/Spinner.jsx";

const features = [
  {
    icon: FolderKanban,
    text: "Manage projects efficiently",
  },
  {
    icon: Users,
    text: "Collaborate with your team",
  },
  {
    icon: ChartNoAxesCombined,
    text: "Track project progress",
  },
];

function AuthLayout() {
  return (
    <main className="grid min-h-dvh bg-surface lg:grid-cols-2">
      {/* Left Branding Panel */}
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-indigo-700 via-primary to-indigo-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        {/* Decorative Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-white/10"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-40 size-96 rounded-full bg-secondary/20"
        />

        {/* Brand */}
        <div className="relative flex items-center gap-3">
          <img
            src="/flowpilot_logo.png"
            alt=""
            className="size-12 rounded-xl bg-white p-1"
          />

          <span className="text-2xl font-extrabold">
            Flow<span className="text-teal-300">Pilot</span>
          </span>
        </div>

        {/* Main Content */}
        <div className="relative max-w-lg py-12">
          <h1 className="text-4xl font-extrabold leading-tight xl:text-5xl">
            Great teamwork starts here.
          </h1>

          <p className="mt-5 text-base leading-relaxed text-white">
            Manage projects, organize tasks and collaborate with your team — all
            in one place.
          </p>

          <div className="mt-10 space-y-5">
            {features.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3">
                  <Icon size={22} />
                </div>

                <span className="flex-1 text-sm font-medium">{text}</span>

                <CheckCircle2 size={18} className="text-teal-300" />
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-sm text-white">
          Plan. Collaborate. Deliver.
        </p>
      </aside>

      {/* Right Authentication Panel */}
      <section className="auth-panel flex min-h-dvh flex-col items-center justify-center bg-surface px-5 py-10 text-text-primary sm:px-10">
        <div className="w-full max-w-md">
          <Brand showTagline className="mb-10" />

          <Suspense fallback={<Spinner vertical className="min-h-64 w-full" />}>
            <Outlet />
          </Suspense>

          <p className="mt-8 text-center text-xs text-text-secondary">
            &copy; {new Date().getFullYear()} FlowPilot. All rights reserved.
          </p>
        </div>
      </section>
    </main>
  );
}

export default AuthLayout;
