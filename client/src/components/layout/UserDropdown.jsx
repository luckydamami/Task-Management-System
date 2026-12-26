import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";

import ThemeSwitcher from "../common/ThemeSwitcher.jsx";
import { logoutUser } from "../../features/auth/authThunks.js";
import { getInitials } from "../../utils/getInitials.js";
import { ROUTES } from "../../constants/routes.js";

function UserDropdown() {
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);
  const loading = useSelector((state) => state.auth.loading);

  const initials = getInitials(user?.name);

  // Close on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event) => {
      if (!dropdownRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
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

  // Logout
  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();

      setIsOpen(false);
      toast.success("Logged out successfully");

      navigate(ROUTES.LOGIN, {
        replace: true,
      });
    } catch (error) {
      toast.error(typeof error === "string" ? error : "Logout failed");
    }
  };

  return (
    <div
      ref={dropdownRef}
      className="relative"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      {/* Background Blur Overlay */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={() => {
            setIsOpen(false);
            buttonRef.current?.focus();
          }}
          className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm"
        />
      )}
      {/* Profile Trigger */}
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-label="User profile"
        onClick={() => setIsOpen((prev) => !prev)}
        className="
          flex items-center gap-3 rounded-xl p-1.5
          motion-safe:transition-colors hover:bg-background
          focus-visible:outline-2
          relative z-50
          focus-visible:outline-focus-ring
        "
      >
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary-text">
          {initials}
        </div>

        <div className="hidden max-w-32 text-left md:block">
          <p className="truncate text-sm font-bold text-text-primary">
            {user?.name || "User"}
          </p>

          <p className="text-xs text-text-secondary">My workspace</p>
        </div>

        <ChevronDown
          size={16}
          className={`
            text-text-secondary motion-safe:transition-transform
            ${isOpen ? "rotate-180" : ""}
          `}
        />
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div
          className="
            absolute right-0 top-full z-50 mt-3
            w-72 max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-6rem)]
            overflow-y-auto overscroll-contain
            rounded-2xl border border-border bg-surface shadow-xl
          "
        >
          {/* User Information */}
          <div className="border-b border-border p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-bold text-primary-text">
                {initials}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-text-primary">
                  {user?.name || "FlowPilot User"}
                </p>

                <p className="mt-1 truncate text-xs text-text-secondary">
                  {user?.email || "No email available"}
                </p>
              </div>
            </div>
          </div>

          <div className="border-b border-border p-4">
            <ThemeSwitcher />
          </div>

          {/* Account Actions */}
          <div className="p-2">
            <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-text-secondary">
              Account
            </p>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loading}
              className="
                flex w-full items-center gap-3
                rounded-xl px-3 py-3 text-left
                text-sm font-semibold text-danger-text
                motion-safe:transition-colors hover:bg-danger-bg
                disabled:cursor-not-allowed
                disabled:opacity-50
                focus-visible:outline-2
                focus-visible:outline-danger-text
              "
            >
              {loading ? (
                <LoaderCircle size={18} className="motion-safe:animate-spin" />
              ) : (
                <LogOut size={18} />
              )}

              {loading ? "Logging out..." : "Sign Out"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDropdown;
