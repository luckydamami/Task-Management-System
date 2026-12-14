import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import store from "./app/store.js";
import { setCredentials } from "./features/auth/authSlice.js";
import { setProjects } from "./features/projects/projectSlice.js";
import { projectMockData } from "./constants/projectMockData.js";
import "./index.css";
import App from "./App.jsx";

// Temporary development testing
store.dispatch(
  setCredentials({
    name: "Lucky",
    email: "demo@taskflow.com",
  }),
);

store.dispatch(setProjects(projectMockData));

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
