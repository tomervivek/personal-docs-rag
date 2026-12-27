import Chunk from "../models/Chunk.js";

export async function retrieve(vector, limit = 5) {
  const chunks = await Chunk.find({}).lean();
  const queryVector = Array.from(vector);
  const queryMagnitude = Math.sqrt(
    queryVector.reduce((sum, value) => sum + value * value, 0),
  );

  if (!queryMagnitude) return [];

  return chunks
    .map((chunk) => {
      const chunkVector = Array.from(chunk.embedding || []);
      if (chunkVector.length !== queryVector.length) return null;

      const dotProduct = queryVector.reduce(
        (sum, value, index) => sum + value * chunkVector[index],
        0,
      );
      const chunkMagnitude = Math.sqrt(
        chunkVector.reduce((sum, value) => sum + value * value, 0),
      );
      if (!chunkMagnitude) return null;

      return {
        ...chunk,
        score: dotProduct / (queryMagnitude * chunkMagnitude),
      };
    })
    .filter(Boolean)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}
