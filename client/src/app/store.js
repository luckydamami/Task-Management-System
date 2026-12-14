import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice.js";
import projectReducer from "../features/projects/projectSlice.js";
import taskReducer from "../features/tasks/taskSlice.js";
import memberReducer from "../features/members/memberSlice.js";
import commentReducer from "../features/comments/commentSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    projects: projectReducer,
    tasks: taskReducer,
    members: memberReducer,
    comments: commentReducer,
  },

  devTools: import.meta.env.DEV,
});

export default store;
