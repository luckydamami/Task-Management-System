import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { getMeApi } from "./api/authApi.js";
import { getApiErrorMessage } from "./utils/apiError.js";
import store from "./app/store.js";

import "./index.css";
import App from "./App.jsx";

// Temporary API connection test
getMeApi()
  .then((data) => {
    console.log("API Response:", data);
  })
  .catch((error) => {
    console.log("HTTP Status:", error.response?.status);

    console.log("API Message:", getApiErrorMessage(error));
  });
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
