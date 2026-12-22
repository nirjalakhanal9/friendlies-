
import {
  getAllProjects,
  getUserApplications,
  getProjectById,
  createApplication,
  createProject,
  updateProject,
  deleteProject
} from "../models/projectModel.js";

import { AppError } from "../utils/AppError.js";

// Check whether the logged-in user is an admin
function requireAdmin(req) {
  if (req.user.role !== "admin") {
    throw new AppError("Access denied. Admin permission required.", 403);
  }
}

// Validate project information
function validateProject(data) {
  const { title, type, has, needs, roles } = data;

  if (
    !title ||
    typeof title !== "string" ||
    !title.trim() ||
    !type ||
    typeof type !== "string" ||
    !type.trim()
  ) {
    throw new AppError("Project title and type are required", 400);
  }

  if (
    !Array.isArray(has) ||
    !Array.isArray(needs) ||
    !Array.isArray(roles)
  ) {
    throw new AppError("Has, needs and roles must be arrays", 400);
  }

  if (
    !roles.every(
      (role) =>
        role &&
        typeof role.name === "string" &&
        role.name.trim() &&
        (role.filledBy === null ||
          typeof role.filledBy === "string")
    )
  ) {
    throw new AppError("Invalid project roles", 400);
  }

  if (
    !has.every((item) => typeof item === "string" && item.trim()) ||
    !needs.every((item) => typeof item === "string" && item.trim())
  ) {
    throw new AppError("Invalid project skills", 400);
  }

  return {
    title: title.trim(),
    type: type.trim(),
    has: has.map((item) => item.trim()),
    needs: needs.map((item) => item.trim()),
    roles: roles.map((role) => ({
      name: role.name.trim(),
      filledBy: role.filledBy
    }))
  };
}

// READ: Get all projects
export async function listProjects(req, res) {
  const projects = await getAllProjects();
  const applications = await getUserApplications(req.user.id);

  res.json({
    projects,
    applications
  });
}

// READ: Get one project
export async function getProject(req, res) {
  const projectId = Number(req.params.id);

  if (!Number.isInteger(projectId) || projectId <= 0) {
    throw new AppError("Invalid project ID", 400);
  }

  const project = await getProjectById(projectId);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  res.json({ project });
}

// CREATE: Admin creates a project
export async function addProject(req, res) {
  requireAdmin(req);

  const projectData = validateProject(req.body);
  const project = await createProject(projectData);

  res.status(201).json({
    message: "Project created successfully",
    project
  });
}

// UPDATE: Admin updates a project
export async function editProject(req, res) {
  requireAdmin(req);

  const projectId = Number(req.params.id);

  if (!Number.isInteger(projectId) || projectId <= 0) {
    throw new AppError("Invalid project ID", 400);
  }

  const existingProject = await getProjectById(projectId);

  if (!existingProject) {
    throw new AppError("Project not found", 404);
  }

  const projectData = validateProject(req.body);
  const project = await updateProject(projectId, projectData);

  res.json({
    message: "Project updated successfully",
    project
  });
}

// DELETE: Admin deletes a project
export async function removeProject(req, res) {
  requireAdmin(req);

  const projectId = Number(req.params.id);

  if (!Number.isInteger(projectId) || projectId <= 0) {
    throw new AppError("Invalid project ID", 400);
  }

  const project = await deleteProject(projectId);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  res.json({
    message: "Project deleted successfully",
    project
  });
}

// APPLY: User applies for a project role
export async function applyToProject(req, res) {
  const projectId = Number(req.params.id);
  const { roleName } = req.body;

  if (!Number.isInteger(projectId) || projectId <= 0) {
    throw new AppError("Invalid project ID", 400);
  }

  if (!roleName || typeof roleName !== "string" || !roleName.trim()) {
    throw new AppError("Please select a valid role", 400);
  }

  const project = await getProjectById(projectId);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  const selectedRole = project.roles.find(
    (role) => role.name === roleName.trim()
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
    roleName.trim()
  );

  if (!application) {
    throw new AppError("You have already requested this role", 409);
  }

  res.status(201).json({
    message: "Application submitted successfully",
    application
  });
}
