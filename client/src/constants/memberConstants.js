export const PROJECT_ROLE = {
  OWNER: "owner",
  MANAGER: "manager",
  MEMBER: "member",
};

export const MEMBER_ROLE_OPTIONS = [
  {
    label: "Manager",
    value: PROJECT_ROLE.MANAGER,
  },
  {
    label: "Member",
    value: PROJECT_ROLE.MEMBER,
  },
];

export const MEMBER_ROLE_VARIANTS = {
  owner: "purple",
  manager: "primary",
  member: "default",
};
