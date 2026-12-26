import { Menu } from "lucide-react";

import Breadcrumbs from "./Breadcrumbs.jsx";
import UserDropdown from "./UserDropdown.jsx";

function Navbar({ isSidebarOpen, onMenuClick }) {
  return (
    <header
      className="
        sticky top-0 z-30 lg:z-[60]
        flex h-16 items-center justify-between gap-3
        border-b border-border
        bg-surface
        px-4 sm:px-6 lg:h-20 lg:px-8
      "
    >
      {/* Left Section */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label="Open sidebar"
          aria-controls="workspace-sidebar"
          aria-expanded={isSidebarOpen}
          onClick={onMenuClick}
          className="
            inline-flex size-10 shrink-0
            items-center justify-center
            rounded-xl border border-border
            text-text-secondary
            motion-safe:transition-colors
            hover:bg-background hover:text-primary-text
            focus-visible:outline-2
            focus-visible:outline-focus-ring
            lg:hidden
          "
        >
          <Menu size={22} />
        </button>

        {/* Breadcrumbs */}
        <div className="min-w-0">
          <Breadcrumbs />
        </div>
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-3">
        <div
          aria-hidden="true"
          className="hidden h-8 w-px bg-border sm:block"
        />

        <UserDropdown />
      </div>
    </header>
  );
}

export default Navbar;
