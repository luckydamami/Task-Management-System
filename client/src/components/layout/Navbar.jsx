import { Menu } from "lucide-react";
import Breadcrumbs from "./Breadcrumbs.jsx";
import UserDropdown from "./UserDropdown.jsx";

function Navbar({ isSidebarOpen, onMenuClick }) {
  return (
    <header className="flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          aria-label="Open sidebar"
          aria-expanded={isSidebarOpen}
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={21} />
        </button>
        <Breadcrumbs />
      </div>
      <UserDropdown />
    </header>
  );
}

export default Navbar;
