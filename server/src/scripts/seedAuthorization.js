import "dotenv/config";
import mongoose from "mongoose";

import connectDB, { DEV_DB } from "../config/db.js";
import initModels from "../config/initModels.js";

import User from "../models/User.js";
import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";
import Task from "../models/Task.js";

import { ROLES } from "../constants/roles.js";

const seedAuthorization = async () => {
  try {
    // Prevent accidental production seeding
    if (process.env.NODE_ENV !== "development") {
      throw new Error("Seeding is only allowed in development");
    }

    await connectDB();

    if (mongoose.connection.name !== DEV_DB) {
      throw new Error("Unexpected database name. Seeding cancelled");
    }

    await initModels();

    const demoUsers = [
      {
        name: "Demo Owner",
        email: "owner@taskflow.test",
      },
      {
        name: "Demo Manager",
        email: "manager@taskflow.test",
      },
      {
        name: "Demo Member",
        email: "member@taskflow.test",
      },
      {
        name: "Demo Outsider",
        email: "outsider@taskflow.test",
      },
    ];

    const users = [];

    // Create demo users if they do not exist
    for (const demoUser of demoUsers) {
      let user = await User.findOne({
        email: demoUser.email,
      });

      if (!user) {
        user = await User.create({
          ...demoUser,
          password: "Taskflow@123",
        });
      }

      users.push(user);
    }

    const [owner, manager, member, outsider] = users;

    // Create demo project
    let project = await Project.findOne({
      name: "RBAC Demo Project",
      ownerId: owner._id,
    });

    if (!project) {
      project = await Project.create({
        name: "RBAC Demo Project",
        description: "Project created for authorization testing",
        ownerId: owner._id,
        status: "in-progress",
      });
    }

    // Create project memberships
    const memberships = [
      {
        userId: owner._id,
        role: ROLES.OWNER,
      },
      {
        userId: manager._id,
        role: ROLES.MANAGER,
      },
      {
        userId: member._id,
        role: ROLES.MEMBER,
      },
    ];

    for (const membership of memberships) {
      await ProjectMember.updateOne(
        {
          projectId: project._id,
          userId: membership.userId,
        },
        {
          $set: {
            role: membership.role,
          },
        },
        {
          upsert: true,
          runValidators: true,
        },
      );
    }

    // Outsider intentionally has no membership

    // Create a task assigned to Member
    let memberTask = await Task.findOne({
      projectId: project._id,
      title: "Build Login Page - RBAC Demo",
    });

    if (!memberTask) {
      memberTask = await Task.create({
        title: "Build Login Page - RBAC Demo",
        description: "Create login page UI",
        projectId: project._id,
        createdBy: owner._id,
        assignedTo: member._id,
        status: "todo",
        priority: "medium",
      });
    }

    // Create a task assigned to Manager
    let managerTask = await Task.findOne({
      projectId: project._id,
      title: "Review Backend APIs - RBAC Demo",
    });

    if (!managerTask) {
      managerTask = await Task.create({
        title: "Review Backend APIs - RBAC Demo",
        projectId: project._id,
        createdBy: owner._id,
        assignedTo: manager._id,
        status: "todo",
        priority: "high",
      });
    }

    console.log("\nAuthorization seed successful!\n");

    console.table([
      {
        role: "Owner",
        email: owner.email,
        id: owner._id.toString(),
      },
      {
        role: "Manager",
        email: manager.email,
        id: manager._id.toString(),
      },
      {
        role: "Member",
        email: member.email,
        id: member._id.toString(),
      },
      {
        role: "Outsider",
        email: outsider.email,
        id: outsider._id.toString(),
      },
    ]);

    console.log("PROJECT_ID:", project._id.toString());

    console.log("MEMBER_TASK_ID:", memberTask._id.toString());

    console.log("MANAGER_TASK_ID:", managerTask._id.toString());
  } catch (error) {
    console.error("Seeding error:", error.message);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAuthorization();
