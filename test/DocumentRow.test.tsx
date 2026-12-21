import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import DocumentRow from "../app/components/DocumentRow";

const doc = { filename: "handbook.pdf", chunks: 12 };

const setup = (busy: string | null = null) => {
  const onReindex = vi.fn();
  const onDelete = vi.fn();
  render(
    <ul>
      <DocumentRow doc={doc} busy={busy} onReindex={onReindex} onDelete={onDelete} />
    </ul>,
  );
  return { onReindex, onDelete };
};

describe("DocumentRow", () => {
  it("shows the file name and chunk count", () => {
    setup();
    expect(screen.getByText("handbook.pdf")).toBeInTheDocument();
    expect(screen.getByText("12 chunks")).toBeInTheDocument();
  });

  it("calls re-index and delete with the file name", async () => {
    const { onReindex, onDelete } = setup();
    await userEvent.click(screen.getByRole("button", { name: "Re-index handbook.pdf" }));
    await userEvent.click(screen.getByRole("button", { name: "Delete handbook.pdf" }));
    expect(onReindex).toHaveBeenCalledWith("handbook.pdf");
    expect(onDelete).toHaveBeenCalledWith("handbook.pdf");
  });

  it("disables both buttons while an action is running", () => {
    setup("other.md");
    expect(screen.getByRole("button", { name: "Re-index handbook.pdf" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Delete handbook.pdf" })).toBeDisabled();
  });
});
