import pdf from "pdf-parse";

export async function extractText(file) {
  if (file.mimetype === "application/pdf" || /\.pdf$/i.test(file.originalname)) {
    const parsed = await pdf(file.buffer);
    return parsed.text;
  }
  return file.buffer.toString("utf8");
}
