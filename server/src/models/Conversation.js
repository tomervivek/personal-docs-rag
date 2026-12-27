import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema({
  messages: [{
    role: { type: String, enum: ["user", "assistant"] },
    content: String,
    citations: [{ documentId: String, documentName: String, snippet: String }],
  }],
}, { timestamps: true });

export default mongoose.model("Conversation", conversationSchema);
