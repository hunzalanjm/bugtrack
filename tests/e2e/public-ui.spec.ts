import { expect, test } from "@playwright/test";

const viewports = [320, 360, 375, 390, 430, 768, 1024, 1280, 1440];

test("public landing page fits the requested viewport widths", async ({ page }) => {
  for (const width of viewports) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
    }));
    expect(dimensions.documentWidth, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(dimensions.viewportWidth);
  }
});

test("public and auth pages do not overflow at the requested viewport widths", async ({ page }) => {
  test.setTimeout(120_000);
  const routes = ["/features", "/how-it-works", "/about", "/contact", "/login", "/signup", "/forgot-password", "/reset-password"];
  for (const width of viewports) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator("body")).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
      }));
      expect(dimensions.documentWidth, `horizontal overflow on ${route} at ${width}px`).toBeLessThanOrEqual(dimensions.viewportWidth);
    }
  }
});

test("mobile navigation opens, closes with Escape, and keeps links usable", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const dialog = page.getByRole("dialog", { name: "Mobile navigation" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Login" })).toBeVisible();
  await expect(dialog.getByRole("link", { name: /Get started/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("workspace preview changes the sample when a file is selected", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const filePicker = page.getByRole("combobox", { name: "Choose preview file" });
  await filePicker.selectOption("auth-spec");
  await expect(page.getByText("tests/e2e/auth.spec.ts")).toBeVisible();
  await expect(page.getByLabel("tests/e2e/auth.spec.ts sample code")).toBeVisible();
});
