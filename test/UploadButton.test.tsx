import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import UploadButton, { ACCEPT } from "../app/components/UploadButton";

const fileInput = (container: HTMLElement) => container.querySelector('input[type="file"]') as HTMLInputElement;

describe("UploadButton", () => {
  it("accepts every supported file type", () => {
    const { container } = render(<UploadButton uploading={false} onFile={() => {}} />);
    const accept = fileInput(container).accept;
    expect(accept).toBe(ACCEPT);
    for (const ext of ["md", "txt", "pdf", "docx", "pptx", "xlsx", "csv", "json", "yaml", "html"]) {
      expect(accept).toContain(`.${ext}`);
    }
  });

  it("passes the chosen file on", async () => {
    const onFile = vi.fn();
    const { container } = render(<UploadButton uploading={false} onFile={onFile} />);
    const file = new File(["hello"], "notes.md", { type: "text/markdown" });
    await userEvent.upload(fileInput(container), file);
    expect(onFile).toHaveBeenCalledWith(file);
  });

  it("is disabled and says so while uploading", () => {
    render(<UploadButton uploading onFile={() => {}} />);
    expect(screen.getByRole("button", { name: /Uploading/ })).toBeDisabled();
  });
});
