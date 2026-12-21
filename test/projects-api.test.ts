import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createProject,
  deleteDocument,
  getProject,
  listDocuments,
  listProjects,
  reindexDocument,
  uploadDocument,
} from "../app/lib/projects";

const respond = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const mockFetch = (res: Response) => {
  const fn = vi.fn().mockResolvedValue(res);
  vi.stubGlobal("fetch", fn);
  return fn;
};

afterEach(() => vi.unstubAllGlobals());

describe("projects API client", () => {
  it("sends the token and returns the projects", async () => {
    const fetchMock = mockFetch(respond([{ id: "1", name: "A" }]));
    const projects = await listProjects("tok");
    expect(projects).toEqual([{ id: "1", name: "A" }]);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/projects$/);
    expect(init.headers.Authorization).toBe("Bearer tok");
  });

  it("throws the server message when a project is not found", async () => {
    mockFetch(respond({ message: "Project not found" }, 404));
    await expect(getProject("tok", "x")).rejects.toThrow("Project not found");
  });

  it("joins an array of validation messages", async () => {
    mockFetch(respond({ message: ["name too short", "name must be a string"] }, 400));
    await expect(createProject("tok", "")).rejects.toThrow("name too short, name must be a string");
  });

  it("falls back to a default message when the error body is not JSON", async () => {
    mockFetch(new Response("<html>bad gateway</html>", { status: 502 }));
    await expect(listProjects("tok")).rejects.toThrow("Failed to load projects.");
  });

  it("posts the project name as JSON", async () => {
    const fetchMock = mockFetch(respond({ id: "1", name: "Docs" }, 201));
    await createProject("tok", "Docs");
    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ name: "Docs" });
  });

  it("returns an empty list when the documents response has no list", async () => {
    mockFetch(respond({}));
    expect(await listDocuments("tok", "p1")).toEqual([]);
  });

  it("returns the documents of a project", async () => {
    mockFetch(respond({ documents: [{ filename: "a.md", chunks: 3 }] }));
    expect(await listDocuments("tok", "p1")).toEqual([{ filename: "a.md", chunks: 3 }]);
  });

  it("uploads the file as multipart form data and shows the server's reason when rejected", async () => {
    const fetchMock = mockFetch(respond({ message: "Unsupported file type." }, 400));
    const file = new File(["x"], "a.exe");
    await expect(uploadDocument("tok", "p1", file)).rejects.toThrow("Unsupported file type.");
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain("/chat/documents?projectId=p1");
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.body as FormData).get("file")).toBe(file);
  });

  it("encodes file names with spaces and symbols in delete and re-index", async () => {
    const fetchMock = mockFetch(respond({}));
    await deleteDocument("tok", "p1", "my file #1.md");
    expect(String(fetchMock.mock.calls[0][0])).toContain("/chat/documents/my%20file%20%231.md?projectId=p1");
    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");

    fetchMock.mockResolvedValue(respond({}));
    await reindexDocument("tok", "p1", "a b.md");
    expect(String(fetchMock.mock.calls[1][0])).toContain("/chat/documents/a%20b.md/reindex?projectId=p1");
  });
});
