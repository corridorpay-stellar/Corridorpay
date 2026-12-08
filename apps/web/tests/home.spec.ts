import { test, expect } from "@playwright/test";

test("landing page presents the product and navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /digital dollars in/i })).toBeVisible();
  await expect(page.getByRole("link", { name: "Start a payout" })).toHaveAttribute("href", "/send");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav.getByRole("link")).toHaveCount(5);
});

test("send page renders the payout workspace", async ({ page }) => {
  await page.goto("/send");
  await expect(page.getByRole("heading", { name: "Send a payout", level: 1 })).toBeVisible();
  await expect(page.getByLabel("Recipient country")).toBeVisible();
});

test("markets page lists corridors", async ({ page }) => {
  await page.goto("/markets");
  await expect(page.getByRole("heading", { name: "Payout corridors", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Nigeria" })).toBeVisible();
});

test("how it works page explains the flow", async ({ page }) => {
  await page.goto("/how-it-works");
  await expect(page.getByRole("heading", { name: "How it works", level: 1 })).toBeVisible();
  await expect(page.getByText("SEP-10", { exact: true }).first()).toBeVisible();
});

test("track page offers payout lookup", async ({ page }) => {
  await page.goto("/track");
  await expect(page.getByRole("heading", { name: "Track a payout", level: 1 })).toBeVisible();
  await expect(page.getByLabel("Payout reference")).toBeVisible();
});
