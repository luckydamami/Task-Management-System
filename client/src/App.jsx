import { Toaster } from "react-hot-toast";
import AppRouter from "./routes/AppRouter.jsx";
import AuthInitializer from "./components/common/AuthInitializer.jsx";

function App() {
  return (
    <>
      <AuthInitializer>
        <AppRouter />
      </AuthInitializer>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 2500,
          style: {
            background: "var(--color-surface)",
            color: "var(--color-text-primary)",
            border: "1px solid var(--color-border)",
          },
          success: {
            iconTheme: {
              primary: "var(--color-success-text)",
              secondary: "var(--color-success-bg)",
            },
          },
          error: {
            iconTheme: {
              primary: "var(--color-danger-text)",
              secondary: "var(--color-danger-bg)",
            },
          },
        }}
      />
    </>
  );
}

export default App;
