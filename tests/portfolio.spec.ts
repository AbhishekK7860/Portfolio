import { test, expect } from "@playwright/test";

test("home route loads cleanly with current role, kineticdrive.in spotlight, and freelance status", async ({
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
  await expect(page.getByText("Kinetic Drive Tech Solutions").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Visit kineticdrive\.in/i })).toBeVisible();

  // Private client names must remain absent
  const bodyText = (await page.locator("body").innerText()).toLowerCase();
  expect(bodyText).not.toContain("fleetpulse");
  expect(bodyText).not.toContain("dv infocom");
  expect(bodyText).not.toContain("fusion fashion");
  expect(bodyText).not.toContain("aarogya");
  expect(bodyText).not.toContain("available for work");
  expect(bodyText).not.toContain("available for hire");

  expect(errors).toEqual([]);
});

test("work route tablist switches preview panel, Blender 3D toggle, and filters cleanly", async ({
  page,
}) => {
  await page.goto("/work");

  const workSection = page.locator("#work");
  await expect(workSection.getByRole("heading", { name: "What I build" })).toBeVisible();

  const erpTab = workSection.getByRole("tab", { name: /Business software/i });
  await erpTab.click();
  await expect(erpTab).toHaveAttribute("aria-selected", "true");
  await expect(
    workSection.getByRole("tabpanel").getByRole("heading", { name: /Business software/i }),
  ).toBeVisible();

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

test("lab route renders all 3 Blender 3D specimens and interactive controls", async ({ page }) => {
  await page.goto("/lab");

  await expect(page.getByRole("heading", { name: "Interactive 3D Lab" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Orbital Gimbal Gyroscope" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Optical Rotary Dial" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Layered Monolith Stack" })).toBeVisible();

  const turboBtn = page.getByRole("button", { name: "Calm" });
  await expect(turboBtn).toBeVisible();
  await turboBtn.click();
  await expect(page.getByRole("button", { name: "Turbo" })).toBeVisible();

  const explodeBtn = page.getByRole("button", { name: "Explode layers" });
  await explodeBtn.click();
  await expect(page.getByRole("button", { name: "Assemble" })).toBeVisible();
});

test("about and contact routes render cleanly with Ask Nemo dialog", async ({ page }) => {
  await page.goto("/about");
  await expect(
    page.getByRole("heading", { name: "Engineering systems that hold up in production" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Field notes" })).toBeVisible();

  await page.goto("/contact");
  await expect(page.getByRole("heading", { name: "Let's build something solid." })).toBeVisible();
  await expect(page.getByText("mrzubane786@gmail.com")).toBeVisible();

  await page.locator("header").getByRole("button", { name: "Ask Nemo" }).click();
  const dialog = page.getByRole("dialog", { name: "Nemo portfolio assistant" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Close assistant" }).click();
  await expect(dialog).not.toBeVisible();
});

test("clicking Visit kineticdrive.in triggers transition curtain safely", async ({ page }) => {
  await page.goto("/");
  await page.addInitScript(() => {
    window.open = () => null;
  });

  const portalLink = page.getByRole("link", { name: /Visit kineticdrive\.in/i });
  await expect(portalLink).toHaveAttribute("href", "https://kineticdrive.in");
  await expect(portalLink).toHaveAttribute("rel", "noopener noreferrer");

  // Trigger click feedback without actually navigating away to external host in CI
  await portalLink.evaluate((el) => {
    el.addEventListener("click", (event) => event.preventDefault(), { once: true });
  });
  await portalLink.click();
  await expect(page.getByRole("status").getByText("kineticdrive.in")).toBeVisible({
    timeout: 3000,
  });
});

test("no horizontal overflow at 390px mobile viewport across routes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/", "/work", "/lab", "/about", "/contact"]) {
    await page.goto(route);
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 1;
    });
    expect(overflow, `horizontal overflow on ${route}`).toBe(false);
  }
});

test("respects prefers-reduced-motion cleanly", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Abhishek Kesarwani" })).toBeVisible();
  await page.goto("/lab");
  await expect(page.getByRole("heading", { name: "Interactive 3D Lab" })).toBeVisible();
});
