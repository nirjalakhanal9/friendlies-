
import { Router } from "express";

import {
  listProjects,
  getProject,
  addProject,
  editProject,
  removeProject,
  applyToProject
} from "../controllers/projectController.js";

import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

// Read all projects
router.get("/", requireAuth, listProjects);

// Read one project
router.get("/:id", requireAuth, getProject);

// Create a project (Admin only)
router.post("/", requireAuth, addProject);

// Update a project (Admin only)
router.put("/:id", requireAuth, editProject);

// Delete a project (Admin only)
router.delete("/:id", requireAuth, removeProject);

// Apply to a project
router.post("/:id/apply", requireAuth, applyToProject);

export default router;
