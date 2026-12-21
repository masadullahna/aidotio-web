import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ChatMessage from "../app/components/ChatMessage";
import type { Message, RetrievedPassage } from "../app/types/chat";

const passage: RetrievedPassage = {
  content: "Every employee gets 24 days.",
  metadata: { source: "handbook.md", section: "Leave" },
};

const assistant = (over: Partial<Message> = {}): Message => ({
  id: "1",
  sender: "assistant",
  text: "24 days.",
  timestamp: "10:00 AM",
  ...over,
});

describe("ChatMessage", () => {
  it("shows a user message as plain text", () => {
    render(<ChatMessage message={{ id: "u", sender: "user", text: "How many days?", timestamp: "10:00 AM" }} />);
    expect(screen.getByText("How many days?")).toBeInTheDocument();
    expect(screen.getByText("10:00 AM")).toBeInTheDocument();
  });

  it("shows shimmer lines instead of text while waiting for the answer", () => {
    render(<ChatMessage message={assistant({ text: "" })} waiting />);
    expect(screen.getByRole("status", { name: "Generating answer" })).toBeInTheDocument();
  });

  it("removes [Source: ...] tags from the answer text", () => {
    render(<ChatMessage message={assistant({ text: "Employees get 24 days [Source: handbook.md, Section: Leave]." })} />);
    expect(screen.getByText(/Employees get 24 days\./)).toBeInTheDocument();
    expect(screen.queryByText(/Source: handbook\.md/)).not.toBeInTheDocument();
  });

  it("hides a source tag that is still arriving while the answer streams", () => {
    render(<ChatMessage message={assistant({ text: "Employees get 24 days [Sour" })} />);
    expect(screen.queryByText(/\[Sour/)).not.toBeInTheDocument();
    expect(screen.getByText(/Employees get 24 days/)).toBeInTheDocument();
  });

  it("shows no Sources section when there are no citations", () => {
    render(<ChatMessage message={assistant()} />);
    expect(screen.queryByText("Sources")).not.toBeInTheDocument();
  });

  it("opens the sources list with file and section, and the passages behind a source", async () => {
    const onViewPassages = vi.fn();
    render(
      <ChatMessage
        message={assistant({ citations: ["Source: handbook.md, Section: Leave"], passages: [passage] })}
        onViewPassages={onViewPassages}
      />,
    );
    const toggle = screen.getByRole("button", { name: /Sources/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("handbook.md")).toBeInTheDocument();
    expect(screen.getByText("Section: Leave")).toBeInTheDocument();

    await userEvent.click(screen.getByTitle("Open this source on the right"));
    expect(onViewPassages).toHaveBeenCalledWith([passage]);
  });

  it("falls back to all passages when a citation matches none exactly", async () => {
    const onViewPassages = vi.fn();
    render(
      <ChatMessage
        message={assistant({ citations: ["Source: other.md, Section: X"], passages: [passage] })}
        onViewPassages={onViewPassages}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Sources/ }));
    await userEvent.click(screen.getByTitle("Open this source on the right"));
    expect(onViewPassages).toHaveBeenCalledWith([passage]);
  });

  it("shows a citation that does not follow the format as it is", async () => {
    render(<ChatMessage message={assistant({ citations: ["handbook.md"] })} />);
    await userEvent.click(screen.getByRole("button", { name: /Sources/ }));
    expect(screen.getByText("handbook.md")).toBeInTheDocument();
  });
});
