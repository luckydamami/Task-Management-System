import User from "../models/User.js";
import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";
import Task from "../models/Task.js";
import Comment from "../models/Comment.js";

const initModels = async () => {
  const models = [User, Project, ProjectMember, Task, Comment];

  for (const model of models) {
    await model.init();

    console.log(`Model initialized: ${model.modelName}`);
  }
};

export default initModels;
