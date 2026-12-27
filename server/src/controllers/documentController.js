import Document from "../models/Document.js";
import Chunk from "../models/Chunk.js";
import { extractText } from "../services/parser.js";
import { chunkText } from "../services/chunker.js";
import { embed } from "../services/embedding.js";

async function processDocument(document, file) {
  try {
    const text = await extractText(file);
    if (!text?.trim()) throw new Error("No text could be extracted");
    const chunks = chunkText(text);
    for (let index = 0; index < chunks.length; index++) {
      await Chunk.create({
        documentId: document._id,
        documentName: document.originalName,
        text: chunks[index],
        chunkIndex: index,
        embedding: await embed(chunks[index]),
      });
    }
    document.status = "ready";
    await document.save();
  } catch (error) {
    document.status = "failed";
    document.error = error.message;
    await document.save();
  }
}

export async function uploadDocument(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: "File is required" });
    const document = await Document.create({
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });
    processDocument(document, req.file);
    res.status(202).json(document);
  } catch (error) {
    next(error);
  }
}

export async function listDocuments(_req, res, next) {
  try {
    res.json(await Document.find().sort({ createdAt: -1 }));
  } catch (error) {
    next(error);
  }
}

export async function deleteDocument(req, res, next) {
  try {
    await Chunk.deleteMany({ documentId: req.params.id });
    const document = await Document.findByIdAndDelete(req.params.id);
    if (!document) return res.status(404).json({ error: "Document not found" });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
