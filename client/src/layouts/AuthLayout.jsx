import { Suspense } from "react";
import Spinner from "../components/ui/Spinner.jsx";
import { Outlet } from "react-router-dom";
import { LayoutDashboard } from "lucide-react";

function AuthLayout() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-white">
            <LayoutDashboard size={28} />
          </div>

          <h1 className="text-3xl font-bold">TaskFlow</h1>

          <p className="mt-2 text-sm text-slate-500">
            Plan. Collaborate. Deliver.
          </p>
        </div>

        <Suspense fallback={<Spinner className="min-h-64 w-full" />}>
          <Outlet />
        </Suspense>

        <p className="mt-6 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} TaskFlow
        </p>
      </div>
    </main>
  );
}

export default AuthLayout;
