import { useEffect } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

import { restoreSession } from "../../features/auth/authThunks.js";
import { clearCredentials } from "../../features/auth/authSlice.js";

import { resetProjects } from "../../features/projects/projectSlice.js";
import { resetTasks } from "../../features/tasks/taskSlice.js";
import { resetMembers } from "../../features/members/memberSlice.js";
import { resetComments } from "../../features/comments/commentSlice.js";

import { setupAuthInterceptor } from "../../api/axiosInstance.js";

import Spinner from "../ui/Spinner.jsx";
import Button from "../ui/Button.jsx";

function AuthInitializer({ children }) {
  const dispatch = useDispatch();
  const store = useStore();

  const { initialized, initializing, sessionError } = useSelector(
    (state) => state.auth,
  );

  // Configure global unauthorized handler
  useEffect(() => {
    const cleanup = setupAuthInterceptor(() => {
      const { isAuthenticated } = store.getState().auth;

      if (!isAuthenticated) return;

      dispatch(clearCredentials());
      dispatch(resetProjects());
      dispatch(resetTasks());
      dispatch(resetMembers());
      dispatch(resetComments());

      toast.error("Your session has expired. Please sign in again.");
    });

    return cleanup;
  }, [dispatch, store]);

  // Restore session on application startup
  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  // Server or network error
  if (sessionError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center">
        <img src="/flowpilot_logo.png" alt="Flow-Pilot" className="size-16" />
        <AlertCircle size={40} className="text-danger-text" />

        <h2 className="text-xl font-semibold">Unable to verify your session</h2>

        <p className="text-sm text-text-secondary">{sessionError}</p>

        <Button
          loading={initializing}
          disabled={initializing}
          onClick={() => dispatch(restoreSession())}
        >
          Try Again
        </Button>
      </div>
    );
  }

  // Session verification loading screen
  if (!initialized || initializing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
        <img src="/flowpilot_logo.png" alt="" className="size-16" />

        <h2 className="text-lg font-semibold text-text-primary">Flow-Pilot</h2>

        <Spinner label="Verifying your session..." />
      </div>
    );
  }

  return children;
}

export default AuthInitializer;
