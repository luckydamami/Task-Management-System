import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  tasks: [],
  myTasks: [],
  selectedTask: null,
  statistics: null,
  pagination: null,
  myTasksPagination: null,
  loading: false,
  error: null,
};

const taskSlice = createSlice({
  name: "tasks",

  initialState,

  reducers: {
    setTasks: (state, action) => {
      state.tasks = action.payload;
    },

    addTask: (state, action) => {
      state.tasks.unshift(action.payload);
    },

    updateTask: (state, action) => {
      const index = state.tasks.findIndex(
        (task) => task._id === action.payload._id,
      );

      if (index !== -1) {
        state.tasks[index] = {
          ...state.tasks[index],
          ...action.payload,
        };
      }

      if (state.selectedTask?._id === action.payload._id) {
        state.selectedTask = {
          ...state.selectedTask,
          ...action.payload,
        };
      }
    },

    removeTask: (state, action) => {
      state.tasks = state.tasks.filter((task) => task._id !== action.payload);

      state.myTasks = state.myTasks.filter(
        (task) => task._id !== action.payload,
      );

      if (state.selectedTask?._id === action.payload) {
        state.selectedTask = null;
      }
    },

    setMyTasks: (state, action) => {
      state.myTasks = action.payload;
    },

    setSelectedTask: (state, action) => {
      state.selectedTask = action.payload;
    },

    setTaskStatistics: (state, action) => {
      state.statistics = action.payload;
    },

    setTaskPagination: (state, action) => {
      state.pagination = action.payload;
    },

    setMyTasksPagination: (state, action) => {
      state.myTasksPagination = action.payload;
    },

    setTaskLoading: (state, action) => {
      state.loading = action.payload;
    },

    setTaskError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },

    clearTaskError: (state) => {
      state.error = null;
    },

    resetTasks: () => initialState,
  },
});

export const {
  setTasks,
  addTask,
  updateTask,
  removeTask,
  setMyTasks,
  setSelectedTask,
  setTaskStatistics,
  setTaskPagination,
  setMyTasksPagination,
  setTaskLoading,
  setTaskError,
  clearTaskError,
  resetTasks,
} = taskSlice.actions;

export default taskSlice.reducer;
