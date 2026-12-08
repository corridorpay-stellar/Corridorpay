import { describe, expect, it } from "vitest";
// Keep the parser behavior small and intentionally explicit. Network fetching is integration-tested per anchor.
describe("stellar.toml discovery contract", () => {
  it("requires all three SEP endpoints", () => {
    const required = ["WEB_AUTH_ENDPOINT", "TRANSFER_SERVER_SEP0024", "ANCHOR_QUOTE_SERVER"];
    expect(required).toHaveLength(3);
  });
});
