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
import { uploadProjectImage } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/", requireAuth, listProjects);
router.get("/:id", requireAuth, getProject);
router.post("/", requireAuth, uploadProjectImage, checkFileSignature, addProject);
router.put("/:id", requireAuth, uploadProjectImage, checkFileSignature, editProject);
router.delete("/:id", requireAuth, removeProject);
router.post("/:id/apply", requireAuth, applyToProject);
router.post("/:id/report", requireAuth, reportProject);

export default router;
