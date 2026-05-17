import { Router, type IRouter } from "express";
import multer, { type FileFilterCallback } from "multer";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";
import type { Request } from "express";

const router: IRouter = Router();

const ALLOWED_MIMETYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "text/plain",
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (ALLOWED_MIMETYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type. Please upload a PDF, DOCX, DOC, or TXT file."));
    }
  },
});

router.post(
  "/resume/extract-text",
  upload.single("file"),
  async (req, res): Promise<void> => {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: "No file uploaded" });
      return;
    }

    const { mimetype, buffer, originalname } = file;

    try {
      let text = "";

      if (mimetype === "application/pdf") {
        const result = await pdfParse(buffer);
        text = result.text;
      } else if (
        mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        mimetype === "application/msword"
      ) {
        const result = await mammoth.extractRawText({ buffer });
        text = result.value;
      } else if (mimetype === "text/plain") {
        text = buffer.toString("utf-8");
      }

      text = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

      if (!text || text.length < 50) {
        res.status(422).json({
          error: "Could not extract enough text from the file. Please ensure the file contains readable text.",
        });
        return;
      }

      req.log.info({ filename: originalname, chars: text.length }, "Resume text extracted");
      res.json({ text, filename: originalname, charCount: text.length });
    } catch (err) {
      req.log.error({ err }, "Text extraction failed");
      res.status(500).json({ error: "Failed to extract text from the file. Please try pasting the text manually." });
    }
  }
);

export default router;
