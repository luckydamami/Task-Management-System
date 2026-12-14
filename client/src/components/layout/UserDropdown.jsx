import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { ChevronDown, LogOut } from "lucide-react";

import { clearCredentials } from "../../features/auth/authSlice.js";
import { resetProjects } from "../../features/projects/projectSlice.js";
import { resetTasks } from "../../features/tasks/taskSlice.js";
import { resetMembers } from "../../features/members/memberSlice.js";
import { resetComments } from "../../features/comments/commentSlice.js";

import { ROUTES } from "../../constants/routes.js";

function UserDropdown() {
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);

  const user = useSelector((state) => state.auth.user);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!dropdownRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  // Logout and clear Redux state
  const handleLogout = () => {
    dispatch(clearCredentials());
    dispatch(resetProjects());
    dispatch(resetTasks());
    dispatch(resetMembers());
    dispatch(resetComments());

    setIsOpen(false);

    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <div ref={dropdownRef} className="relative">
      {/* Profile Button */}
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-label="User profile"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-3 rounded-lg p-1.5 hover:bg-slate-100"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-primary">
          {user?.name?.charAt(0).toUpperCase() || "U"}
        </div>

        <span className="hidden max-w-32 truncate text-sm font-medium md:block">
          {user?.name || "User"}
        </span>

        <ChevronDown size={16} className="text-slate-500" />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-slate-200 bg-white shadow-lg">
          {/* User Information */}
          <div className="border-b border-slate-200 p-4">
            <p className="truncate text-sm font-semibold">
              {user?.name || "TaskFlow User"}
            </p>

            <p className="mt-1 truncate text-xs text-slate-500">
              {user?.email || "No email available"}
            </p>
          </div>

          {/* Logout Button */}
          <div className="p-2">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-danger hover:bg-red-50"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDropdown;
