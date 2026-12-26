import { Suspense } from "react";
import Spinner from "../components/ui/Spinner.jsx";
import { Outlet } from "react-router-dom";

function AuthLayout() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <img src="/flowpilot_logo.png" alt="" className="mx-auto mb-2 size-20" />

          <h1 className="text-3xl font-bold text-primary">
            Flow-<span className="text-[#14B8A6]">Pilot</span>
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Plan. Collaborate. Deliver.
          </p>
        </div>

        <Suspense fallback={<Spinner className="min-h-64 w-full" />}>
          <Outlet />
        </Suspense>

        <p className="mt-6 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} Flow-Pilot
        </p>
      </div>
    </main>
  );
}

export default AuthLayout;
