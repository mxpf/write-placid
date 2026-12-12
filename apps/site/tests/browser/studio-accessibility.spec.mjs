import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

function formatViolations(violations) {
  return violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    description: violation.description,
    targets: violation.nodes.map((node) => node.target.join(" ")),
  }));
}

test("Studio shell has no detectable WCAG A or AA violations", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Write Placid Studio");
  await expect(page.getByRole("button", { name: "New piece +", exact: true })).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(formatViolations(results.violations)).toEqual([]);
});

test("Studio primary controls are keyboard reachable", async ({ page }) => {
  await page.goto("/");
  const liveLink = page.getByRole("link", { name: "View live", exact: true });
  await page.keyboard.press("Tab");
  await expect(liveLink).toBeFocused();
  const focusStyle = await liveLink.evaluate((element) => {
    const style = getComputedStyle(element);
    return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
  });
  expect(focusStyle.outlineStyle).not.toBe("none");
  expect(focusStyle.outlineWidth).not.toBe("0px");
});

test("editor dialogs keep keyboard focus inside and cancel without editing", async ({ page }) => {
  const draft = {
    id: "550e8400-e29b-41d4-a716-446655440000", type: "post", status: "draft",
    slug: "fixture", title: "Fixture", body: "Café", date: "2026-01-01", tags: [],
  };
  await page.route("**/api/content", route => route.fulfill({ json: { documents: [draft] } }));
  await page.route("**/api/content/drive", route => route.fulfill({ json: { configured: false } }));
  await page.goto("/?slug=fixture");
  const editor = page.getByRole("textbox", { name: "Main text" });
  await expect(editor).toHaveText("Café");
  const dialog = page.getByRole("dialog");
  for (const action of ["Add link", "Add image"]) {
    await editor.evaluate(element => {
      element.focus();
      window.getSelection().selectAllChildren(element.querySelector("p"));
    });
    await page.getByRole("button", { name: action, exact: true }).click();
    const first = dialog.locator("input").first();
    await expect(first).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("button", { name: action, exact: true })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(first).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(editor).toHaveText("Café");
    await expect(editor.locator("a, img")).toHaveCount(0);
  }
});
