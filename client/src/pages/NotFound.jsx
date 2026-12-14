import { Link } from "react-router-dom";
import { ROUTES } from "../constants/routes.js";

function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <h1 className="text-8xl font-bold text-primary">404</h1>

      <h2 className="mt-4 text-2xl font-semibold">Page not found</h2>

      <p className="mt-2 text-slate-500">
        The page you are looking for does not exist.
      </p>

      <Link
        to={ROUTES.HOME}
        className="mt-6 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover"
      >
        Go Back Home
      </Link>
    </main>
  );
}

export default NotFound;
