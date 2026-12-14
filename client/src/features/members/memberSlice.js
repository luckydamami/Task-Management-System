import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  members: [],
  loading: false,
  error: null,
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
