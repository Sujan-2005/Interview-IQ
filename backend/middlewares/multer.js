import multer from "multer";
import crypto from "crypto";
import path from "path";
import fs from "fs";

const uploadDir = path.resolve("public");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, uploadDir);
  },
  filename: function (_req, _file, cb) {
    cb(null, `${Date.now()}-${crypto.randomUUID()}.pdf`);
  },
});

const fileFilter = (_req, file, cb) => {
  const isPdf =
    file.mimetype === "application/pdf" ||
    file.originalname.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    return cb(new Error("Only PDF files are allowed."), false);
  }
  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
