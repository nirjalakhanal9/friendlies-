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

function requireAdmin(req) {
  if (req.user.role !== "admin") {
    throw new AppError("Access denied. Admin permission required.", 403);
  }
}

function validateProject(data) {
  const { title, type, description, has, needs, roles, creditAgreement } = data;

  if (
    !title || typeof title !== "string" || !title.trim() ||
    !type || typeof type !== "string" || !type.trim() ||
    !description || typeof description !== "string" || !description.trim()
  ) {
    throw new AppError("Project title, type and description are required", 400);
  }

  if (!Array.isArray(has) || !Array.isArray(needs) || !Array.isArray(roles)) {
    throw new AppError("Skills and roles must be provided as lists", 400);
  }

  if (roles.length === 0) {
    throw new AppError("Add at least one open role", 400);
  }

  if (!roles.every((role) =>
    role &&
    typeof role.name === "string" &&
    role.name.trim() &&
    (role.filledBy === null || typeof role.filledBy === "string") &&
    (role.requirements === undefined || typeof role.requirements === "string")
  )) {
    throw new AppError("Each role needs a valid name and requirements", 400);
  }

  if (
    !has.every((item) => typeof item === "string" && item.trim()) ||
    !needs.every((item) => typeof item === "string" && item.trim())
  ) {
    throw new AppError("Invalid project skills", 400);
  }

  if (creditAgreement !== true) {
    throw new AppError("Please confirm the credit agreement", 400);
  }

  return {
    title: title.trim(),
    type: type.trim(),
    description: description.trim(),
    has: has.map((item) => item.trim()),
    needs: needs.map((item) => item.trim()),
    roles: roles.map((role) => ({
      name: role.name.trim(),
      requirements: (role.requirements || "").trim(),
      filledBy: role.filledBy
    })),
    creditAgreement: true
  };
}

export async function listProjects(req, res) {
  const projects = await getAllProjects();
  const applications = await getUserApplications(req.user.id);
  res.json({ projects, applications });
}

export async function getProject(req, res) {
  const projectId = Number(req.params.id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    throw new AppError("Invalid project ID", 400);
  }
  const project = await getProjectById(projectId);
  if (!project) throw new AppError("Project not found", 404);
  res.json({ project });
}

// Any signed in student can publish a project.
export async function addProject(req, res) {
  const projectData = validateProject(req.body);
  const project = await createProject(projectData, req.user.id);
  res.status(201).json({ message: "Project created successfully", project });
}

// Project editing and deletion remain restricted to admins.
export async function editProject(req, res) {
  requireAdmin(req);
  const projectId = Number(req.params.id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    throw new AppError("Invalid project ID", 400);
  }
  const existingProject = await getProjectById(projectId);
  if (!existingProject) throw new AppError("Project not found", 404);
  const projectData = validateProject(req.body);
  const project = await updateProject(projectId, projectData);
  res.json({ message: "Project updated successfully", project });
}

export async function removeProject(req, res) {
  requireAdmin(req);
  const projectId = Number(req.params.id);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    throw new AppError("Invalid project ID", 400);
  }
  const project = await deleteProject(projectId);
  if (!project) throw new AppError("Project not found", 404);
  res.json({ message: "Project deleted successfully", project });
}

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
  if (!project) throw new AppError("Project not found", 404);

  const selectedRole = project.roles.find((role) => role.name === roleName.trim());
  if (!selectedRole) throw new AppError("Role does not exist in this project", 404);
  if (selectedRole.filledBy) throw new AppError("This role has already been filled", 400);

  const application = await createApplication(projectId, req.user.id, roleName.trim());
  if (!application) throw new AppError("You have already requested this role", 409);

  res.status(201).json({ message: "Application submitted successfully", application });
}
