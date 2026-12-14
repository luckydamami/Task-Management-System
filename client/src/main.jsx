import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import store from "./app/store.js";
import { setCredentials } from "./features/auth/authSlice.js";
import "./index.css";
import App from "./App.jsx";

// Temporary dashboard testing
store.dispatch(
  setCredentials({
    name: "Lucky",
    email: "demo@taskflow.com",
  }),
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
