import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";

import store from "./app/store.js";

import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);

// import { StrictMode } from "react";
// import { createRoot } from "react-dom/client";

// import { BrowserRouter } from "react-router-dom";
// import { Provider } from "react-redux";

// import store from "./app/store.js";

// import { setCredentials } from "./features/auth/authSlice.js";
// import { setProjects } from "./features/projects/projectSlice.js";
// import { setTasks } from "./features/tasks/taskSlice.js";
// import { setMembers } from "./features/members/memberSlice.js";
// import { setComments } from "./features/comments/commentSlice.js";

// import { projectMockData } from "./constants/projectMockData.js";
// import { taskMockData } from "./constants/taskMockData.js";
// import { memberMockData } from "./constants/memberMockData.js";
// import { commentMockData } from "./constants/commentMockData.js";

// import "./index.css";
// import App from "./App.jsx";

// // Temporary authentication
// store.dispatch(
//   setCredentials({
//     _id: "user-1",
//     name: "Lucky",
//     email: "demo@taskflow.com",
//   }),
// );

// const getDate = (days) => {
//   const date = new Date();
//   date.setDate(date.getDate() + days);
//   return date.toISOString();
// };

// // Additional testing tasks
// const additionalTasks = [
//   {
//     _id: "task-5",
//     projectId: "1",
//     title: "Build Product API",
//     description: "Create product management endpoints.",
//     status: "in-progress",
//     priority: "high",
//     assignedTo: "user-1",
//     dueDate: getDate(-2),
//     completedAt: null,
//     createdAt: getDate(-5),
//   },
//   {
//     _id: "task-6",
//     projectId: "3",
//     title: "Update Contact Form",
//     description: "Improve portfolio contact form.",
//     status: "todo",
//     priority: "medium",
//     assignedTo: "user-1",
//     dueDate: getDate(4),
//     completedAt: null,
//     createdAt: getDate(-1),
//   },
//   {
//     _id: "task-7",
//     projectId: "4",
//     title: "Build Analytics Chart",
//     description: "Implement data visualization.",
//     status: "in-review",
//     priority: "urgent",
//     assignedTo: "user-1",
//     dueDate: getDate(6),
//     completedAt: null,
//     createdAt: getDate(-2),
//   },
// ];

// const testTasks = [...taskMockData, ...additionalTasks];

// // Synchronize project statistics
// const testProjects = projectMockData.map((project) => {
//   const tasks = testTasks.filter((task) => task.projectId === project._id);

//   return {
//     ...project,

//     totalTasks: tasks.length,

//     completedTasks: tasks.filter((task) => task.status === "completed").length,
//   };
// });

// // Initialize Redux data
// store.dispatch(setProjects(testProjects));
// store.dispatch(setTasks(testTasks));
// store.dispatch(setMembers(memberMockData));
// store.dispatch(setComments(commentMockData));

// createRoot(document.getElementById("root")).render(
//   <StrictMode>
//     <Provider store={store}>
//       <BrowserRouter>
//         <App />
//       </BrowserRouter>
//     </Provider>
//   </StrictMode>,
// );
