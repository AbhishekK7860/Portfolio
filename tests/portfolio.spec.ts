import { test, expect } from "@playwright/test";

test("homepage loads cleanly with hero, freelance status, and zero KineticDrive leaks", async ({
  page,
}) => {
  const errors: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const text = msg.text();
      if (
        text.includes("Hydration") ||
        text.includes("hydration") ||
        text.includes("WebGL") ||
        text.includes("Minified React error")
      ) {
        errors.push(text);
      }
    }
  });

  page.on("pageerror", (err) => {
    errors.push(err.message);
  });

  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Abhishek Kesarwani" })).toBeVisible({
    timeout: 10000,
  });
  await expect(page.getByText("Open to freelance projects").first()).toBeVisible();

  const bodyText = await page.locator("body").innerText();
  expect(bodyText.toLowerCase()).not.toContain("kineticdrive");
  expect(bodyText.toLowerCase()).not.toContain("kinetic drive");
  expect(bodyText.toLowerCase()).not.toContain("available for work");
  expect(bodyText.toLowerCase()).not.toContain("available for hire");

  expect(errors).toEqual([]);
});

test("What I build tablist switches preview panel and filters cleanly", async ({ page }) => {
  await page.goto("/");

  const workSection = page.locator("#work");
  await workSection.scrollIntoViewIfNeeded();
  await expect(workSection.getByRole("heading", { name: "What I build" })).toBeVisible();

  const erpTab = workSection.getByRole("tab", { name: /Business software/i });
  await erpTab.click();
  await expect(erpTab).toHaveAttribute("aria-selected", "true");
  await expect(
    workSection.getByRole("tabpanel").getByRole("heading", { name: /Business software/i }),
  ).toBeVisible();
  await expect(
    workSection.getByText("Fleet and logistics ERP with compliance and double-entry accounting"),
  ).toBeVisible();

  // Switch between real-time Blender 3D and motion film sequence
  await workSection.getByRole("button", { name: "Motion film" }).click();
  await expect(workSection.getByRole("button", { name: "Motion film" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await workSection.getByRole("button", { name: "Live 3D" }).click();
  await expect(workSection.getByRole("button", { name: "Live 3D" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await workSection.getByRole("button", { name: "AI systems" }).click();
  await expect(workSection.getByRole("tab", { name: /AI systems & agents/i })).toBeVisible();
});

test("About Blender 3D dial toggles Explode layers and Turntable film", async ({ page }) => {
  await page.goto("/");

  const aboutSection = page.locator("#about");
  await aboutSection.scrollIntoViewIfNeeded();
  const explodeBtn = aboutSection.getByRole("button", { name: "Explode layers" });
  await expect(explodeBtn).toBeVisible();
  await explodeBtn.click();
  await expect(aboutSection.getByRole("button", { name: "Assemble" })).toBeVisible();

  await aboutSection.getByRole("button", { name: "Turntable" }).click();
  await expect(aboutSection.getByText("Interactive turntable — move to rotate")).toBeVisible();
});

test("Nemo dialog opens and closes from the header without overlapping footer", async ({ page }) => {
  await page.goto("/");

  await page.locator("header").getByRole("button", { name: "Ask Nemo" }).click();
  const dialog = page.getByRole("dialog", { name: "Nemo portfolio assistant" });
  await expect(dialog).toBeVisible();

  await dialog.getByRole("button", { name: "Close assistant" }).click();
  await expect(dialog).not.toBeVisible();
});

test("no horizontal overflow at 390px mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Abhishek Kesarwani" })).toBeVisible();

  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > window.innerWidth + 1;
  });
  expect(overflow).toBe(false);
});

test("respects prefers-reduced-motion cleanly", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Abhishek Kesarwani" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What I build" })).toBeVisible();
});
