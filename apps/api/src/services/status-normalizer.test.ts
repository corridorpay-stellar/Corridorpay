import { describe, expect, it } from "vitest";
import { normalizeAnchorStatus } from "./status-normalizer.js";
describe("normalizeAnchorStatus", () => {
  it("normalizes common SEP-24 statuses without assuming unknown values", () => {
    expect(normalizeAnchorStatus("completed")).toBe("completed");
    expect(normalizeAnchorStatus("incomplete")).toBe("pending_user_action");
    expect(normalizeAnchorStatus("vendor_custom_state")).toBe("unknown");
  });
});
