
import { Router } from "express";

import {
  listProjects,
  applyToProject
} from "../controllers/projectController.js";

import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", requireAuth, listProjects);

router.post("/:id/apply", requireAuth, applyToProject);

export default router;
