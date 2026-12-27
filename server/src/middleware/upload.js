import multer from "multer";

const allowed = new Set([
  "application/pdf", "text/plain", "text/markdown", "application/json",
  "text/javascript", "application/javascript", "text/typescript",
]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (allowed.has(file.mimetype) || /\.(pdf|md|markdown|txt|js|jsx|ts|tsx|json|py|java|cs|go|rs|yml|yaml)$/i.test(file.originalname)) {
      callback(null, true);
    } else {
      callback(new Error("Unsupported file type"));
    }
  },
});
