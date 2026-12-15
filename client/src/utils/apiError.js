import axios from "axios";

export const getApiErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  if (axios.isAxiosError(error)) {
    // Request timeout
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return "Request timed out. Please try again.";
    }

    // Network or CORS error
    if (!error.response) {
      return "Unable to connect to the server. Please check your connection.";
    }

    // Backend error message
    const message = error.response.data?.message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }

    // HTTP status-based fallback
    switch (error.response.status) {
      case 400:
        return "Invalid request.";

      case 401:
        return "Authentication required.";

      case 403:
        return "You do not have permission.";

      case 404:
        return "Requested resource not found.";

      case 409:
        return "Conflict detected. Please refresh and try again.";

      case 422:
        return "Validation failed.";

      case 429:
        return "Too many requests. Please try again later.";

      case 500:
        return "Internal server error.";

      default:
        return fallback;
    }
  }

  if (error instanceof Error) {
    return error.message || fallback;
  }

  return fallback;
};
