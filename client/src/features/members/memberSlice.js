import { createSlice } from "@reduxjs/toolkit";

import {
  fetchProjectMembers,
  addProjectMember,
  updateProjectMemberRole,
  removeProjectMember,
} from "./memberThunks.js";

const initialState = {
  members: [],
  loading: false,
  error: null,
  activeProjectId: null,
  activeRequestId: null,
};

// Insert or update member
const upsertMember = (state, member) => {
  const index = state.members.findIndex(
    (item) =>
      item._id === member._id ||
      (member.userId &&
        item.projectId === member.projectId &&
        item.userId === member.userId),
  );

  if (index === -1) {
    state.members.push(member);
  } else {
    state.members[index] = {
      ...state.members[index],
      ...member,
    };
  }
};

const memberSlice = createSlice({
  name: "members",

  initialState,

  reducers: {
    setMembers: (state, action) => {
      state.members = action.payload;
    },

    addMember: (state, action) => {
      const exists = state.members.some(
        (member) =>
          member.projectId === action.payload.projectId &&
          member.userId === action.payload.userId,
      );

      if (!exists) {
        state.members.push(action.payload);
      }
    },

    updateMemberRole: (state, action) => {
      const member = state.members.find(
        (item) => item._id === action.payload._id,
      );

      if (member && member.role !== "owner") {
        member.role = action.payload.role;
      }
    },

    removeMember: (state, action) => {
      state.members = state.members.filter(
        (member) => member._id !== action.payload || member.role === "owner",
      );
    },

    removeProjectMembers: (state, action) => {
      if (state.activeProjectId === action.payload) {
        state.activeProjectId = null;
        state.activeRequestId = null;
        state.loading = false;
        state.error = null;
      }

      state.members = state.members.filter(
        (member) => member.projectId !== action.payload,
      );
    },

    setMemberLoading: (state, action) => {
      state.loading = action.payload;
    },

    setMemberError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },

    clearMemberError: (state) => {
      state.error = null;
    },

    resetMembers: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // Fetch Members - Pending
      .addCase(fetchProjectMembers.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.activeProjectId = action.meta.arg;
        state.activeRequestId = action.meta.requestId;
      })

      // Fetch Members - Fulfilled
      .addCase(fetchProjectMembers.fulfilled, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) {
          return;
        }

        const { projectId, members } = action.payload;

        state.members = [
          ...state.members.filter((item) => item.projectId !== projectId),
          ...members,
        ];

        state.loading = false;
        state.activeRequestId = null;
      })

      // Fetch Members - Rejected
      .addCase(fetchProjectMembers.rejected, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) {
          return;
        }

        state.loading = false;
        state.activeRequestId = null;

        state.error = action.meta.aborted
          ? null
          : action.payload || action.error.message || "Unable to fetch members";
      })

      // Add Member
      .addCase(addProjectMember.fulfilled, (state, action) => {
        if (state.activeProjectId === action.meta.arg.projectId) {
          upsertMember(state, action.payload);
        }
      })

      // Update Member Role
      .addCase(updateProjectMemberRole.fulfilled, (state, action) => {
        if (state.activeProjectId === action.meta.arg.projectId) {
          upsertMember(state, action.payload);
        }
      })

      // Remove Member
      .addCase(removeProjectMember.fulfilled, (state, action) => {
        const { projectId, memberId } = action.payload;

        if (state.activeProjectId !== projectId) return;

        state.members = state.members.filter(
          (item) => !(item.projectId === projectId && item._id === memberId),
        );
      });
  },
});

export const {
  setMembers,
  addMember,
  updateMemberRole,
  removeMember,
  removeProjectMembers,
  setMemberLoading,
  setMemberError,
  clearMemberError,
  resetMembers,
} = memberSlice.actions;

export default memberSlice.reducer;
