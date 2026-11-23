// @vitest-environment jsdom
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { loadPluginApp, renderSlot } from "@get-bb/plugin-sdk/testing/app";

const app = await loadPluginApp(() => import("./app"));
const badge = app.threadHeaderActions.find((a) => a.id === "role-badge");
const LONG_INSTRUCTIONS = "Every agent of this role does the thing.\n".repeat(120);

describe("thread header role badge", () => {
  it("keeps the header row a single control and moves the instructions into a portalled dialog", async () => {
    expect(badge).toBeDefined();

    const slot = renderSlot(
      badge!,
      { threadId: "t1", projectId: "p1", isCompactViewport: false },
      {
        rpc: {
          thread_role: () => ({
            roleName: "Wildcard",
            roleSlug: "wildcard",
            description: "Improvises across disciplines",
            color: "violet",
            instructions: LONG_INSTRUCTIONS,
            taskKey: "PROP-1",
          }),
        },
      },
    );

    const chip = await slot.findByRole("button", { name: "Agent role Wildcard" });
    expect(chip.getAttribute("aria-haspopup")).toBe("dialog");
    // Closed: none of the wall of text is inside the header chrome row.
    expect(slot.container.textContent).not.toContain("Every agent of this role");

    fireEvent.click(chip);

    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("Improvises across disciplines");
    expect(dialog.textContent).toContain("PROP-1");

    const pre = dialog.querySelector("pre");
    expect(pre).not.toBeNull();
    expect(pre!.className).toContain("max-h-[min(60dvh,420px)]");
    expect(pre!.className).toContain("overflow-y-auto");
    expect(pre!.textContent).toContain("Every agent of this role");
    // The overlay, not the 48px header row, is what grew.
    expect(slot.container.querySelector("pre")).toBeNull();

    slot.lifecycle.unmount();
  });
});
