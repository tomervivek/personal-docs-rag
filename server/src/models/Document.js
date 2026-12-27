import mongoose from "mongoose";

const documentSchema = new mongoose.Schema({
  originalName: { type: String, required: true },
  mimeType: String,
  size: Number,
  status: { type: String, enum: ["processing", "ready", "failed"], default: "processing" },
  error: String,
}, { timestamps: true });

export default mongoose.model("Document", documentSchema);
