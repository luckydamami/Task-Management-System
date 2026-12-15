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
        }}
      />
    </>
  );
}

export default App;
