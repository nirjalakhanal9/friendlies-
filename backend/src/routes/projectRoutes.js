
import { Router } from "express";

import {
  listProjects,
  getProject,
  addProject,
  editProject,
  removeProject,
  applyToProject,
  reportProject
} from "../controllers/projectController.js";

import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

// Read all projects
router.get("/", requireAuth, listProjects);

// Read one project
router.get("/:id", requireAuth, getProject);

// Any authenticated user can create a project
router.post("/", requireAuth, addProject);

// Owner or admin can update
router.put("/:id", requireAuth, editProject);

// Owner or admin can delete
router.delete("/:id", requireAuth, removeProject);

// Apply to a project
router.post("/:id/apply", requireAuth, applyToProject);
router.post("/:id/report", requireAuth, reportProject);

export default router;
