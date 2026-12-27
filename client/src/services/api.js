const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, options);
  if (!response.ok) throw new Error(await response.text());
  return response;
}

export const documentsApi = {
  async list() {
    const response = await request("/api/documents");
    return response.json();
  },
  async upload(file) {
    const form = new FormData();
    form.append("file", file);
    const response = await request("/api/documents", { method: "POST", body: form });
    return response.json();
  },
  async remove(id) {
    await request(`/api/documents/${id}`, { method: "DELETE" });
  },
};

export { API_URL };
