import axiosInstance from "./axiosInstance.js";

export const getMembersApi = async (projectId) => {
  const response = await axiosInstance.get(`/projects/${projectId}/members`);

  return response.data;
};

export const getAvailableUsersApi = async (projectId, signal) => {
  const response = await axiosInstance.get(
    `/projects/${projectId}/members/available-users`,
    { signal },
  );
  return response.data.data.users;
};

export const addMemberApi = async (projectId, memberData) => {
  const response = await axiosInstance.post(
    `/projects/${projectId}/members`,
    memberData,
  );

  return response.data;
};

export const updateMemberRoleApi = async (projectId, memberId, role) => {
  const response = await axiosInstance.patch(
    `/projects/${projectId}/members/${memberId}/role`,
    { role },
  );

  return response.data;
};

export const removeMemberApi = async (projectId, memberId) => {
  const response = await axiosInstance.delete(
    `/projects/${projectId}/members/${memberId}`,
  );

  return response.data;
};
