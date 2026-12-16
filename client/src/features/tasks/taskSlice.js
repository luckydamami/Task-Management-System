import { createSlice } from "@reduxjs/toolkit";

import {
  fetchTasks,
  createTask,
  fetchTaskById,
  editTask,
  deleteTask,
  assignTask,
  changeTaskStatus,
  fetchTaskStats,
  fetchMyTasks,
} from "./taskThunks.js";

const initialState = {
  tasks: [],
  myTasks: [],
  selectedTask: null,
  statistics: null,
  pagination: null,
  myTasksPagination: null,

  loading: false,
  detailLoading: false,
  mutationLoading: false,
  statsLoading: false,

  error: null,
  detailError: null,
  mutationError: null,
  statsError: null,

  listRequestId: null,
  detailRequestId: null,
  mutationRequestId: null,
  statsRequestId: null,

  myTasksLoading: true,
  myTasksError: null,
  myTasksRequestId: null,
};

// Update existing task references
const mergeTask = (state, updatedTask) => {
  [state.tasks, state.myTasks].forEach((tasks) => {
    const task = tasks.find((item) => item._id === updatedTask._id);

    if (task) {
      Object.assign(task, updatedTask);
    }
  });

  if (state.selectedTask?._id === updatedTask._id) {
    Object.assign(state.selectedTask, updatedTask);
  }
};

const removeTaskFromState = (state, taskId) => {
  state.tasks = state.tasks.filter((task) => task._id !== taskId);

  state.myTasks = state.myTasks.filter((task) => task._id !== taskId);

  if (state.selectedTask?._id === taskId) {
    state.selectedTask = null;
  }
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
      mergeTask(state, action.payload);
    },

    removeTask: (state, action) => {
      removeTaskFromState(state, action.payload);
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

  extraReducers: (builder) => {
    builder

      // FETCH MY TASKS
      .addCase(fetchMyTasks.pending, (state, action) => {
        state.myTasksLoading = true;
        state.myTasksError = null;
        state.myTasksRequestId = action.meta.requestId;
      })

      .addCase(fetchMyTasks.fulfilled, (state, action) => {
        if (state.myTasksRequestId !== action.meta.requestId) {
          return;
        }

        state.myTasks = action.payload.tasks;
        state.myTasksPagination = action.payload.pagination;

        state.myTasksLoading = false;
        state.myTasksRequestId = null;
      })

      .addCase(fetchMyTasks.rejected, (state, action) => {
        if (state.myTasksRequestId !== action.meta.requestId) {
          return;
        }

        state.myTasksLoading = false;
        state.myTasksRequestId = null;

        if (!action.meta.aborted) {
          state.myTasksError =
            action.payload || "Unable to fetch assigned tasks";
        }
      })
      // FETCH TASKS
      .addCase(fetchTasks.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.listRequestId = action.meta.requestId;
      })

      .addCase(fetchTasks.fulfilled, (state, action) => {
        if (state.listRequestId !== action.meta.requestId) return;

        state.tasks = action.payload.tasks;
        state.pagination = action.payload.pagination;
        state.loading = false;
        state.listRequestId = null;
      })

      .addCase(fetchTasks.rejected, (state, action) => {
        if (state.listRequestId !== action.meta.requestId) return;

        state.loading = false;
        state.listRequestId = null;

        if (!action.meta.aborted) {
          state.error = action.payload || "Unable to fetch tasks";
        }
      })

      // FETCH TASK DETAILS
      .addCase(fetchTaskById.pending, (state, action) => {
        state.detailLoading = true;
        state.detailError = null;
        state.selectedTask = null;
        state.detailRequestId = action.meta.requestId;
      })

      .addCase(fetchTaskById.fulfilled, (state, action) => {
        if (state.detailRequestId !== action.meta.requestId) return;

        state.selectedTask = action.payload;
        state.detailLoading = false;
        state.detailRequestId = null;
      })

      .addCase(fetchTaskById.rejected, (state, action) => {
        if (state.detailRequestId !== action.meta.requestId) return;

        state.detailLoading = false;
        state.detailRequestId = null;

        if (!action.meta.aborted) {
          state.detailError = action.payload || "Unable to fetch task";
        }
      })

      // FETCH STATISTICS
      .addCase(fetchTaskStats.pending, (state, action) => {
        state.statsLoading = true;
        state.statsError = null;
        state.statistics = null;
        state.statsRequestId = action.meta.requestId;
      })

      .addCase(fetchTaskStats.fulfilled, (state, action) => {
        if (state.statsRequestId !== action.meta.requestId) return;

        state.statistics = action.payload;
        state.statsLoading = false;
        state.statsRequestId = null;
      })

      .addCase(fetchTaskStats.rejected, (state, action) => {
        if (state.statsRequestId !== action.meta.requestId) return;

        state.statsLoading = false;
        state.statsRequestId = null;

        if (!action.meta.aborted) {
          state.statsError = action.payload || "Unable to fetch statistics";
        }
      });

    // COMMON MUTATION LIFECYCLE
    const mutations = [
      createTask,
      editTask,
      deleteTask,
      assignTask,
      changeTaskStatus,
    ];

    mutations.forEach((thunk) => {
      builder

        .addCase(thunk.pending, (state, action) => {
          state.mutationLoading = true;
          state.mutationError = null;
          state.mutationRequestId = action.meta.requestId;
        })

        .addCase(thunk.fulfilled, (state, action) => {
          if (state.mutationRequestId !== action.meta.requestId) return;

          state.mutationLoading = false;
          state.mutationRequestId = null;

          if (thunk === deleteTask) {
            removeTaskFromState(state, action.payload);
          } else if (thunk !== createTask) {
            mergeTask(state, action.payload);
          }
        })

        .addCase(thunk.rejected, (state, action) => {
          if (state.mutationRequestId !== action.meta.requestId) return;

          state.mutationLoading = false;
          state.mutationRequestId = null;

          state.mutationError = action.payload || "Task operation failed";
        });
    });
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
