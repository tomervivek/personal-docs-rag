import mongoose from "mongoose";

const chunkSchema = new mongoose.Schema({
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: "Document", required: true },
  documentName: { type: String, required: true },
  text: { type: String, required: true },
  chunkIndex: Number,
  embedding: { type: [Number], required: true },
}, { timestamps: true });

export default mongoose.model("Chunk", chunkSchema);
