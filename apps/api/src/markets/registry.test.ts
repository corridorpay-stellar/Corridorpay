import { describe, expect, it } from "vitest";
import { getConfiguredMarkets } from "./registry.js";

describe("market configuration", () => {
  it("always exposes the four configured market definitions", () => {
    const markets = getConfiguredMarkets();
    expect(markets.map((m) => m.countryCode)).toEqual(["NG", "GH", "KE", "ZA"]);
  });
});
