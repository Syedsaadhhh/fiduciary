import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const clearProbe = { identityCandidates: [], identifyingClues: [] };
const findings = { findings: [{ claim: "[PERSON_1] gave potentially inconsistent accounts of entering [LOCATION_1].", kind: "potential-inconsistency", evidence: [
  { relation: "supports", line: 4, quote: "No. I did not enter the [LOCATION_1] before the [TIME_1] alarm." },
  { relation: "challenges", line: 6, quote: "I entered the [LOCATION_1] at [TIME_2], about five minutes before the alarm." },
] }] };

async function interceptedFirebase(page: Page, outputs: unknown[]) {
  const requests: Array<{ body: string; headers: Record<string, string> }> = [];
  const unexpected: string[] = [];
  await page.addInitScript(() => {
    Object.defineProperty(window, "LanguageModel", { configurable: true, value: { availability: () => Promise.resolve("unavailable") } });
  });
  await page.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.host === "127.0.0.1:5174") return route.continue();
    if (["firebaseappcheck.googleapis.com", "content-firebaseappcheck.googleapis.com"].includes(url.hostname)) return route.fulfill({ json: { token: "synthetic-intercepted-token", ttl: "3600s" } });
    if (url.hostname === "firebasevertexai.googleapis.com") {
      requests.push({ body: request.postData() ?? "", headers: request.headers() });
      const value = outputs.shift();
      if (value === undefined) return route.fulfill({ status: 503, json: { error: { message: "No test response configured" } } });
      return route.fulfill({ json: { candidates: [{ content: { role: "model", parts: [{ text: JSON.stringify(value) }] }, finishReason: "STOP", index: 0 }], modelVersion: "intercepted-test-model" } });
    }
    unexpected.push(url.origin);
    return route.abort();
  });
  return { requests, unexpected };
}

async function prepare(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Processing boundary", exact: true }).click();
  await page.getByRole("button", { name: "Prepare local preview" }).click();
  await expect(page.getByText("Fixture policy checks clear", { exact: true })).toBeVisible();
}

test("real SDK falls back only after approval; generated review and receipt preserve provenance", async ({ page }) => {
  const capture = await interceptedFirebase(page, [clearProbe, findings]);
  await prepare(page);
  expect(capture.requests).toHaveLength(0);
  await expect(page.getByRole("button", { name: "Run AI analysis", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Approve this exact preview" }).click();
  expect(capture.requests).toHaveLength(0);
  await page.getByRole("button", { name: "Run AI analysis", exact: true }).click();
  await expect(page.getByRole("button", { name: "Review generated findings" })).toBeVisible();
  expect(capture.requests).toHaveLength(2);
  expect(capture.requests.every(({ body, headers }) => !/Jordan|Dana|Northstar|March 4|7:45|7:50/.test(body) && headers["x-firebase-appcheck"] === "synthetic-intercepted-token")).toBe(true);
  await expect(page.getByRole("region", { name: "Inference receipt" }).getByRole("listitem").filter({ hasText: "Evidence generation" })).toContainText("Cloud · responded");
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export inference receipt" }).click();
  const receipt = await readFile((await (await downloadEvent).path())!, "utf8");
  expect(JSON.parse(receipt)).toMatchObject({ outcome: "complete", rawOnDeviceInferenceVerified: false, sourceMatchedFindings: 1 });
  expect(receipt).not.toMatch(/Jordan|Dana|Northstar|synthetic-intercepted-token|No\. I did not/);
  await page.getByRole("button", { name: "Review generated findings" }).click();
  await expect(page.getByRole("heading", { name: "Proposed findings 1" })).toBeVisible();
  await expect(page.getByText("Jordan Lee gave potentially inconsistent accounts of entering north loading dock.", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Open challenges source, page 1 line 6" }).click();
  await expect(page.locator("#source-p1-l06")).toBeFocused();
  await page.getByRole("button", { name: "Accept finding", exact: true }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");
  const stored = await page.evaluate(() => JSON.stringify({ session: { ...sessionStorage }, local: { ...localStorage } }));
  expect(stored).not.toMatch(/Jordan|Northstar|gave potentially inconsistent|ai-finding/);
  await page.screenshot({ path: "reports/hybrid-generated-review.png", fullPage: true });
  await page.getByRole("button", { name: "Processing boundary", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Inference receipt" })).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
  await page.setViewportSize({ width: 320, height: 900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(capture.unexpected).toEqual([]);
});

test("arbitrary edited testimony cannot use the live route, even after preview approval", async ({ page }) => {
  const capture = await interceptedFirebase(page, []);
  await prepare(page);
  const editor = page.getByRole("textbox", { name: "Candidate JSON" });
  const payload = JSON.parse(await editor.inputValue()) as { lines: Array<{ text: string }> };
  payload.lines[0]!.text = "A different private statement.";
  await editor.fill(JSON.stringify(payload));
  await page.getByRole("button", { name: "Check current payload" }).click();
  await page.getByRole("button", { name: "Approve this exact preview" }).click();
  await page.getByRole("button", { name: "Run AI analysis", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("bundled sanitized fictional sample");
  expect(capture.requests).toHaveLength(0);
});

test("probe concerns block evidence and a local generalization requires fresh approval", async ({ page }) => {
  const concern = { identityCandidates: ["Synthetic candidate"], identifyingClues: [] };
  const capture = await interceptedFirebase(page, [concern, concern]);
  await prepare(page);
  await page.getByRole("button", { name: "Approve this exact preview" }).click();
  await page.getByRole("button", { name: "Run AI analysis", exact: true }).click();
  await expect(page.getByRole("button", { name: "Generalize sample locally" })).toBeVisible();
  expect(capture.requests).toHaveLength(1);
  await page.getByRole("button", { name: "Generalize sample locally" }).click();
  await expect(page.getByRole("button", { name: "Run AI analysis", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Approve this exact preview" }).click();
  await page.getByRole("button", { name: "Run AI analysis", exact: true }).click();
  await expect(page.getByText(/The retry limit is reached/)).toBeVisible();
  expect(capture.requests).toHaveLength(2);
  expect(capture.requests.every(({ body }) => JSON.stringify(body).includes("identityCandidates"))).toBe(true);
  await expect(page.getByRole("button", { name: "Review generated findings" })).toHaveCount(0);
});

test("fabricated model quotes are rejected and never replace review findings", async ({ page }) => {
  const broken = structuredClone(findings);
  broken.findings[0]!.evidence[0]!.quote = "This was never said.";
  const capture = await interceptedFirebase(page, [clearProbe, broken]);
  await prepare(page);
  await page.getByRole("button", { name: "Approve this exact preview" }).click();
  await page.getByRole("button", { name: "Run AI analysis", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("failed exact local source matching");
  await expect(page.getByRole("button", { name: "Review generated findings" })).toHaveCount(0);
  expect(capture.requests).toHaveLength(2);
});
