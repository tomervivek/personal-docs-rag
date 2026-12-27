import { Router } from "express";
import { upload } from "../middleware/upload.js";
import { uploadDocument, listDocuments, deleteDocument } from "../controllers/documentController.js";

const router = Router();
router.get("/", listDocuments);
router.post("/", upload.single("file"), uploadDocument);
router.delete("/:id", deleteDocument);

export default router;
