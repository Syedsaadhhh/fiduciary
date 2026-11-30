import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("source navigation, decisions and per-line review stay independent across reload", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Evidence, in context." })).toBeVisible();
  await expect(page.getByText("Wording & coordinates only")).toBeVisible();
  await page.getByRole("searchbox", { name: "Find in transcript" }).fill("no matches here");
  await expect(page.getByRole("heading", { name: "No source lines match" })).toBeVisible();
  await page.getByRole("button", { name: "Open supports source, page 1 line 4" }).click();
  await expect(page.getByRole("searchbox", { name: "Find in transcript" })).toHaveValue("");
  await expect(page.locator("#source-p1-l04")).toBeFocused();
  await expect(page.locator("#source-p1-l03")).toBeVisible();
  await page.getByRole("button", { name: "Accept finding", exact: true }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");
  await page.getByRole("button", { name: "Mark page 1 line 4 reviewed", exact: true }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
  await page.reload();
  await expect(page.getByText("Accepted", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark page 1 line 4 unreviewed", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Undo decision", exact: true }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
});

test("rejection changes citation coverage, not review progress", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Reject", exact: true }).click();
  await page.getByRole("button", { name: "Source coverage", exact: true }).click();
  const row = page.getByRole("row").filter({ hasText: "No. I did not enter" });
  await expect(row.getByText("Outside findings", { exact: true })).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");
  await row.getByRole("button", { name: "Mark page 1 line 4 reviewed" }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
  await row.getByRole("button", { name: "1:4", exact: false }).click();
  await expect(page.locator("#source-p1-l04")).toBeFocused();
});

test("filters, literal search and next-unreviewed recover without hiding the target", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Accepted 0", exact: true }).click();
  await expect(page.getByRole("heading", { name: "No findings here yet" })).toBeVisible();
  await page.getByRole("button", { name: "Show all findings" }).click();
  await page.getByRole("combobox", { name: "Filter source lines" }).selectOption("outside");
  await expect(page.locator("#source-p1-l04")).toHaveCount(0);
  await page.getByRole("button", { name: "Open challenges source, page 1 line 6" }).click();
  await expect(page.locator("#source-p1-l06")).toBeFocused();
  await page.getByRole("searchbox", { name: "Find in transcript" }).fill("<img src=x onerror=alert(1)>");
  await expect(page.getByRole("heading", { name: "No source lines match" })).toBeVisible();
  await expect(page.locator("img")).toHaveCount(0);
  await page.getByRole("button", { name: "Next unreviewed" }).click();
  await expect(page.locator("#source-p1-l01")).toBeFocused();
});

test("invalid stored review fails closed and review export contains no testimony", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("fiduciary-review-v1", '{"version":1,"documentId":"other-document","reviewedLineIds":["p1-l04"]}'));
  await page.goto("/");
  await expect(page.getByText(/Saved review metadata was invalid/)).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export review" }).click();
  const download = await downloaded;
  const content = await readFile((await download.path())!, "utf8");
  expect(content).not.toMatch(/Jordan Lee|Dana Park|Northstar Components|loading dock at 7:45/);
  expect(JSON.parse(content)).toMatchObject({ format: "fiduciary-review-snapshot", inferencePerformed: false });
});

test("guide and reset work with keyboard, including focus return", async ({ page }) => {
  await page.goto("/");
  const opener = page.getByRole("button", { name: "Sample guide", exact: false });
  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("button", { name: "Close dialog" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await page.getByRole("button", { name: "Mark page 1 line 4 reviewed", exact: true }).click();
  await page.getByRole("button", { name: "Reset review", exact: true }).click();
  await page.getByRole("button", { name: "Reset sample review", exact: true }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");
});

test("fixture production UI has no data requests or external assets, and CSP blocks egress", async ({ page }) => {
  const requests: Array<{ url: string; method: string; body: string | null }> = [];
  const errors: string[] = [];
  page.on("request", (request) => requests.push({ url: request.url(), method: request.method(), body: request.postData() }));
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Accept finding", exact: true }).click();
  await page.getByRole("button", { name: "Processing boundary", exact: true }).click();
  await expect(page.getByRole("button", { name: "Run AI analysis" })).toBeDisabled();
  await expect(page.getByText("No cloud payload authorized.", { exact: true })).toBeVisible();
  expect(requests.every((request) => request.url.startsWith("http://127.0.0.1:4173/") && request.method === "GET" && request.body === null)).toBe(true);
  const blocked = await page.evaluate(async () => {
    try { await fetch("https://example.com/fiduciary-csp-test", { method: "POST", body: "harmless-egress-test" }); return false; }
    catch { return true; }
  });
  expect(blocked).toBe(true);
  expect(errors).toEqual([]);
});

test("review, coverage and processing have no automated WCAG A/AA violations", async ({ page }) => {
  await page.goto("/");
  for (const view of ["Evidence review 3", "Source coverage", "Processing boundary"]) {
    if (view !== "Evidence review 3") await page.getByRole("button", { name: view, exact: true }).click();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations, `${view}: ${JSON.stringify(results.violations)}`).toEqual([]);
  }
});

test("layouts fit narrow widths, reduced motion and a desktop viewport", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const view of ["Evidence review 3", "Source coverage", "Processing boundary"]) {
      await page.getByRole("button", { name: view, exact: true }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${view} at ${width}px`).toBe(true);
    }
  }
  await page.getByRole("button", { name: "Evidence review 3", exact: true }).click();
  await page.screenshot({ path: "reports/fiduciary-lilac-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "reports/fiduciary-lilac-mobile.png", fullPage: true });
});

test("light metallic-purple system keeps matter context and readable controls on mobile", async ({ page }) => {
  await page.goto("/");
  const theme = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const sidebar = getComputedStyle(document.querySelector(".sidebar")!);
    return {
      canvas: root.getPropertyValue("--canvas").trim(),
      accent: root.getPropertyValue("--accent").trim(),
      surface: root.getPropertyValue("--surface-sheen").trim(),
      sidebar: sidebar.backgroundImage,
    };
  });
  expect(theme.canvas).toBe("#f7f3fb");
  expect(theme.accent).toBe("#69429a");
  expect(theme.surface).toContain("linear-gradient");
  expect(theme.sidebar).toContain("linear-gradient");

  await page.setViewportSize({ width: 320, height: 844 });
  await expect(page.getByText("Loading dock inquiry")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const smallestVisibleText = await page.evaluate(() => Math.min(...Array.from(document.querySelectorAll("body *"))
    .filter((element) => element.childNodes.length && Array.from(element.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()))
    .filter((element) => element.getClientRects().length > 0)
    .map((element) => Number.parseFloat(getComputedStyle(element).fontSize))));
  expect(smallestVisibleText).toBeGreaterThanOrEqual(11);

  await page.getByRole("button", { name: "Source coverage", exact: true }).click();
  const mobileLabels = await page.locator(".coverage-table td").evaluateAll((cells) => cells.map((cell) => getComputedStyle(cell, "::before").content));
  expect(mobileLabels).toContain('"Testimony"');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const mobileA11y = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(mobileA11y.violations).toEqual([]);
});

test("local payload preview binds approval to exact bytes and blocks seeded identifiers", async ({ page }) => {
  const dataRequests: string[] = [];
  page.on("request", (request) => { if (request.method() !== "GET") dataRequests.push(request.url()); });
  await page.goto("/");
  await page.getByRole("button", { name: "Processing boundary", exact: true }).click();
  await page.getByRole("button", { name: "Prepare local preview" }).click();
  const editor = page.getByRole("textbox", { name: "Candidate JSON" });
  await expect(page.getByText("Fixture policy checks clear", { exact: true })).toBeVisible();
  const original = await editor.inputValue();
  expect(original).not.toMatch(/Jordan|Dana|Northstar|north loading dock/);
  await page.getByRole("button", { name: "Approve this exact preview" }).click();
  await expect(page.getByRole("button", { name: "Exact preview approved locally" })).toBeDisabled();
  await editor.fill(original + "\n");
  await expect(page.getByText("Draft edited. Check it again before approval.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Approve this exact preview" })).toBeDisabled();
  await page.getByRole("button", { name: "Check current payload" }).click();
  await expect(page.getByRole("button", { name: "Approve this exact preview" })).toBeEnabled();
  const unsafe = JSON.parse(original) as { lines: Array<{ text: string }> };
  unsafe.lines[1]!.text = "Jordan Lee";
  await editor.fill(JSON.stringify(unsafe));
  await page.getByRole("button", { name: "Check current payload" }).click();
  await expect(page.getByText("Fixture policy blocks approval", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Approve this exact preview" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Run AI analysis" })).toBeDisabled();
  expect(await page.evaluate(() => JSON.stringify({ session: { ...sessionStorage }, local: { ...localStorage } }))).not.toMatch(/Jordan|Northstar|PERSON_1|ORGANIZATION_1/);
  expect(dataRequests).toEqual([]);
  await page.reload();
  await page.getByRole("button", { name: "Processing boundary", exact: true }).click();
  await expect(page.getByRole("button", { name: "Prepare local preview" })).toBeVisible();
});

test("prepared payload UI remains accessible and fits at 320px", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Processing boundary", exact: true }).click();
  await page.getByRole("button", { name: "Prepare local preview" }).click();
  await expect(page.getByText("Fixture policy checks clear", { exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
  await page.setViewportSize({ width: 320, height: 900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); window.scrollTo(0, 0); });
  await page.screenshot({ path: "reports/fiduciary-payload-desktop.png", fullPage: true });
});
