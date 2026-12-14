const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api/v1";

/** A project as returned by the API. Counts are filled in once documents and chats are linked to projects. */
export interface Project {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  documentCount?: number;
  chatCount?: number;
}

/** Turns an error response body into one readable message. */
async function errorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    return Array.isArray(data.message) ? data.message.join(", ") : data.message || fallback;
  } catch {
    return fallback;
  }
}

/** Fetches the signed-in user's projects, most recently updated first. */
export async function listProjects(token: string): Promise<Project[]> {
  const res = await fetch(`${API_BASE}/projects`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to load projects."));
  return res.json();
}

/** Fetches one of the signed-in user's projects. Throws "Project not found" for an unknown or foreign id. */
export async function getProject(token: string, id: string): Promise<Project> {
  const res = await fetch(`${API_BASE}/projects/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to load project."));
  return res.json();
}

/** Creates a project with the given name. Throws with the server's message, e.g. when the name is taken. */
export async function createProject(token: string, name: string): Promise<Project> {
  const res = await fetch(`${API_BASE}/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to create project."));
  return res.json();
}

/** A document indexed for a project. */
export interface ProjectDocument {
  filename: string;
  chunks: number;
}

/** A saved chat inside a project. */
export interface ProjectChat {
  id: string;
  title: string;
  updatedAt: string;
}

const authHeader = (token: string) => ({ Authorization: `Bearer ${token}` });

/** Lists the documents indexed for one project. */
export async function listDocuments(token: string, projectId: string): Promise<ProjectDocument[]> {
  const res = await fetch(`${API_BASE}/chat/documents?projectId=${projectId}`, { headers: authHeader(token) });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to load documents."));
  const data = await res.json();
  return Array.isArray(data.documents) ? data.documents : [];
}

/** Uploads and indexes a file into one project. Throws with the server's reason when the file is rejected. */
export async function uploadDocument(token: string, projectId: string, file: File): Promise<void> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch(`${API_BASE}/chat/documents?projectId=${projectId}`, {
    method: "POST",
    headers: authHeader(token),
    body,
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to upload document."));
}

/** Deletes a document and its chunks from one project. */
export async function deleteDocument(token: string, projectId: string, filename: string): Promise<void> {
  const res = await fetch(
    `${API_BASE}/chat/documents/${encodeURIComponent(filename)}?projectId=${projectId}`,
    { method: "DELETE", headers: authHeader(token) },
  );
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to delete document."));
}

/** Re-chunks and re-embeds one stored document. */
export async function reindexDocument(token: string, projectId: string, filename: string): Promise<void> {
  const res = await fetch(
    `${API_BASE}/chat/documents/${encodeURIComponent(filename)}/reindex?projectId=${projectId}`,
    { method: "POST", headers: authHeader(token) },
  );
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to re-index document."));
}

/** Lists the user's chats in one project, most recent first. */
export async function listChats(token: string, projectId: string): Promise<ProjectChat[]> {
  const res = await fetch(`${API_BASE}/chat/sessions?projectId=${projectId}`, { headers: authHeader(token) });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to load chats."));
  return res.json();
}
