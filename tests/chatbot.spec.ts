import { test, expect } from "@playwright/test";

interface CapturedChatBody {
  messages?: Array<{ from: string; text: string }>;
}

test.describe("Nemo Chatbot Boundary & Security Tests", () => {
  test("Security: API key is not exposed to the browser", async ({ page }) => {
    await page.goto("/");
    const content = await page.content();
    expect(content).not.toContain("OPENROUTER_API_KEY");
  });

  test("API failure: friendly error is shown", async ({ page }) => {
    await page.route("/api/chat", async (route) => {
      await route.fulfill({ status: 500, json: { error: "Missing API key configuration." } });
    });

    await page.goto("/");
    await page.locator("header").getByRole("button", { name: "Ask Nemo" }).click();
    await page.fill("input[placeholder='Ask Nemo...']", "Hello");
    await page.click("button[aria-label='Send question']");

    await expect(
      page.locator(
        "text=I'm having trouble connecting to my network right now. Please try again later.",
      ),
    ).toBeVisible();
  });

  test("Chat flow: sends sanitized message list and renders reply", async ({ page }) => {
    let capturedRequest: CapturedChatBody = {};

    await page.route("/api/chat", async (route) => {
      capturedRequest = (await route.request().postDataJSON()) as CapturedChatBody;
      await route.fulfill({ status: 200, json: { reply: "Mock response" } });
    });

    await page.goto("/");
    await page.locator("header").getByRole("button", { name: "Ask Nemo" }).click();
    await page.fill("input[placeholder='Ask Nemo...']", "What does he build?");
    await page.click("button[aria-label='Send question']");

    await expect(page.locator("text=Mock response")).toBeVisible();
    expect(capturedRequest.messages).toBeDefined();
    expect(capturedRequest.messages?.length).toBeGreaterThan(0);
    expect(capturedRequest.messages?.[capturedRequest.messages.length - 1]?.text).toBe(
      "What does he build?",
    );
  });
});
