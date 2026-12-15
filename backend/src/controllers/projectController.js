
import {
  getAllProjects,
  getUserApplications,
  getProjectById,
  createApplication
} from "../models/projectModel.js";

import { AppError } from "../utils/AppError.js";

export async function listProjects(req, res) {
  const projects = await getAllProjects();
  const applications = await getUserApplications(req.user.id);

  res.json({
    projects,
    applications
  });
}

export async function applyToProject(req, res) {
  const projectId = Number(req.params.id);
  const { roleName } = req.body;

  if (!Number.isInteger(projectId) || projectId <= 0) {
    throw new AppError("Invalid project ID", 400);
  }

  if (!roleName || typeof roleName !== "string") {
    throw new AppError("Please select a valid role", 400);
  }

  const project = await getProjectById(projectId);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  const selectedRole = project.roles.find(
    (role) => role.name === roleName
  );

  if (!selectedRole) {
    throw new AppError("Role does not exist in this project", 404);
  }

  if (selectedRole.filledBy) {
    throw new AppError("This role has already been filled", 400);
  }

  const application = await createApplication(
    projectId,
    req.user.id,
    roleName
  );

  if (!application) {
    throw new AppError("You have already requested this role", 409);
  }

  res.status(201).json({
    message: "Application submitted successfully",
    application
  });
}
