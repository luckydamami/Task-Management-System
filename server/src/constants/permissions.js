import { ROLES } from "./roles.js";

export const PERMISSIONS = Object.freeze({
  // Project permissions
  VIEW_PROJECT: "project:view",
  UPDATE_PROJECT: "project:update",
  DELETE_PROJECT: "project:delete",

  // Team permissions
  VIEW_MEMBERS: "member:view",
  ADD_MEMBER: "member:add",
  REMOVE_MEMBER: "member:remove",
  UPDATE_MEMBER_ROLE: "member:update-role",

  // Task permissions
  VIEW_TASK: "task:view",
  CREATE_TASK: "task:create",
  ASSIGN_TASK: "task:assign",
  UPDATE_TASK: "task:update",
  UPDATE_OWN_TASK_STATUS: "task:update-own-status",
  DELETE_TASK: "task:delete",

  // Comment permissions
  ADD_COMMENT: "comment:add",
});

export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.OWNER]: Object.freeze(Object.values(PERMISSIONS)),

  [ROLES.MANAGER]: Object.freeze([
    PERMISSIONS.VIEW_PROJECT,
    PERMISSIONS.UPDATE_PROJECT,

    PERMISSIONS.VIEW_MEMBERS,
    PERMISSIONS.ADD_MEMBER,
    PERMISSIONS.REMOVE_MEMBER,

    PERMISSIONS.VIEW_TASK,
    PERMISSIONS.CREATE_TASK,
    PERMISSIONS.ASSIGN_TASK,
    PERMISSIONS.UPDATE_TASK,
    PERMISSIONS.UPDATE_OWN_TASK_STATUS,
    PERMISSIONS.DELETE_TASK,

    PERMISSIONS.ADD_COMMENT,
  ]),

  [ROLES.MEMBER]: Object.freeze([
    PERMISSIONS.VIEW_PROJECT,
    PERMISSIONS.VIEW_MEMBERS,
    PERMISSIONS.VIEW_TASK,
    PERMISSIONS.UPDATE_OWN_TASK_STATUS,
    PERMISSIONS.ADD_COMMENT,
  ]),
});
