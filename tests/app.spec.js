const { test, expect } = require("@playwright/test");

async function clearAndOpen(page, path = "/") {
  await page.goto(path);
  await page.evaluate(() => localStorage.clear());
  await page.goto(path);
}

test("sharing copy includes defaults and does not rewrite the address bar", async ({ page }) => {
  await clearAndOpen(page);
  await page.locator('.nav-desktop [data-panel="customize-panel"]').click();
  const before = page.url();
  await page.locator("#size-slider").fill("280");
  await expect(page).toHaveURL(before);
  await page.locator("#copy-link").click();
  const copied = await page.evaluate(async () => {
    try {
      return await navigator.clipboard.readText();
    } catch (error) {
      return document.getElementById("share-fallback").value;
    }
  });
  expect(copied).toContain("color=");
  expect(copied).toContain("label=");
  expect(copied).toContain("size=280");
  expect(copied).toContain("radius=");
  expect(copied).toContain("depth=");
});

test("shared links preview without saving until Apply", async ({ page }) => {
  await clearAndOpen(page);
  await page.evaluate(() => {
    localStorage.setItem("buttonColor", "#E53935");
    localStorage.setItem("buttonText", "MINE");
    localStorage.setItem("buttonSize", "240");
    localStorage.setItem("borderRadius", "10");
    localStorage.setItem("depth", "6");
  });
  await page.goto("/?color=22d3ee&label=GLOW&size=320&radius=200&depth=10");
  await expect(page.locator("#share-preview")).toBeVisible();
  await expect(page.locator("#button-label")).toHaveText("GLOW");
  expect(await page.evaluate(() => localStorage.getItem("buttonText"))).toBe("MINE");
  await page.locator("#share-apply").click();
  await expect(page.locator("#share-preview")).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem("buttonText"))).toBe("GLOW");
  expect(page.url()).not.toContain("color=");
});

test("Keep mine restores the saved look and old links still preview", async ({ page }) => {
  await clearAndOpen(page);
  await page.evaluate(() => {
    localStorage.setItem("buttonColor", "#E53935");
    localStorage.setItem("buttonText", "MINE");
    localStorage.setItem("buttonSize", "240");
    localStorage.setItem("borderRadius", "10");
    localStorage.setItem("depth", "6");
  });
  await page.goto("/?color=7c3aed&label=PLAY&size=300&radius=20&depth=12");
  await page.locator("#share-keep").click();
  await expect(page.locator("#button-label")).toHaveText("MINE");
  await page.goto("/#c=7C3AED&t=PUSH&s=300&r=20&d=12");
  await expect(page.locator("#button-label")).toHaveText("PUSH");
  await expect(page.locator("#share-preview")).toBeVisible();
});

test("Night Owl needs a counted night press", async ({ page }) => {
  await page.addInitScript(() => {
    const frozen = new Date("2026-12-29T02:15:00").getTime();
    const RealDate = Date;
    class FakeDate extends RealDate {
      constructor(...args) {
        if (args.length) super(...args);
        else super(frozen);
      }
      static now() {
        return frozen;
      }
    }
    window.Date = FakeDate;
  });
  await clearAndOpen(page);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("achievements") || "[]"))).not.toContain("night_owl");
  await page.locator("#press-button").click({ force: true });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("achievements") || "[]"))).toContain("night_owl");
});

test("reset removes only this app's keys", async ({ page }) => {
  await clearAndOpen(page);
  await page.evaluate(() => localStorage.setItem("unrelatedApp", "keep-me"));
  await page.locator('.nav-desktop [data-panel="settings-panel"]').click();
  await page.locator("#reset-everything").click();
  await page.locator("#reset-confirm-btn").click();
  expect(await page.evaluate(() => localStorage.getItem("unrelatedApp"))).toBe("keep-me");
  expect(await page.evaluate(() => localStorage.getItem("pressCount"))).toBeNull();
});

test("Curious survives reload and counts Achievements", async ({ page }) => {
  await clearAndOpen(page);
  await page.locator('.nav-desktop [data-panel="customize-panel"]').click();
  await page.keyboard.press("Escape");
  await page.reload();
  const opened = await page.evaluate(() => JSON.parse(localStorage.getItem("openedPanels") || "[]"));
  expect(opened).toContain("customize-panel");
  await page.locator('.nav-desktop [data-panel="stats-panel"]').click();
  await page.locator('#stats-panel [data-panel="achievements-panel"]').click();
  await expect(page.locator('.achievement[data-achievement="curious"] p')).toContainText("Achievements");
});

test("day rollover resets today and continues a daily streak", async ({ page }) => {
  await clearAndOpen(page);
  await page.locator("#press-button").click({ force: true });
  await page.evaluate(() => {
    const stats = JSON.parse(localStorage.getItem("stats"));
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const key = yesterday.getFullYear() + "-" + String(yesterday.getMonth() + 1).padStart(2, "0") + "-" + String(yesterday.getDate()).padStart(2, "0");
    stats.date = key;
    stats.today = 3;
    stats.history = { [key]: 3 };
    stats.lastActiveDate = key;
    stats.dailyStreak = 1;
    localStorage.setItem("stats", JSON.stringify(stats));
  });
  await page.reload();
  await page.locator("#press-button").click({ force: true });
  const stats = await page.evaluate(() => JSON.parse(localStorage.getItem("stats")));
  expect(stats.today).toBe(1);
  expect(stats.dailyStreak).toBe(2);
});

test("custom presets and undo/redo work", async ({ page }) => {
  await clearAndOpen(page);
  await page.locator('.nav-desktop [data-panel="customize-panel"]').click();
  await page.locator("#ratio-slider").fill("120");
  await page.locator("#undo-button").click();
  await expect.poll(async () => page.evaluate(() => getComputedStyle(document.getElementById("press-button")).getPropertyValue("--button-ratio").trim())).toBe("1");
  await page.locator("#redo-button").click();
  await expect.poll(async () => page.evaluate(() => getComputedStyle(document.getElementById("press-button")).getPropertyValue("--button-ratio").trim())).toBe("1.2");
  await page.locator("#tab-presets").click();
  await page.locator("#preset-name").fill("Mine");
  await page.locator("#save-preset").click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("customPresets") || "[]"));
  expect(saved[0].name).toBe("Mine");
});

test("export and import restore press count", async ({ page }) => {
  await clearAndOpen(page);
  await page.locator("#press-button").click({ force: true });
  await page.locator('.nav-desktop [data-panel="settings-panel"]').click();
  const downloadPromise = page.waitForEvent("download");
  await page.locator("#export-data").click();
  const download = await downloadPromise;
  const file = await download.path();
  await page.evaluate(() => localStorage.setItem("pressCount", "0"));
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#import-data").setInputFiles(file);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => localStorage.getItem("pressCount"))).toBe("1");
});

test("layout keeps counter and mode chip visible", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await clearAndOpen(page);
  await expect(page.locator(".counter")).toBeInViewport();
  await expect(page.locator(".mode-chip")).toBeInViewport();

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.reload();
  const fits = await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);
  expect(fits).toBeTruthy();
  await expect(page.locator(".counter")).toBeInViewport();
  await expect(page.locator(".mode-chip")).toBeInViewport();
});

test("offline reload works after the first visit", async ({ page, context }) => {
  await clearAndOpen(page);
  await page.waitForFunction(() => navigator.serviceWorker);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("#press-button")).toBeVisible();
  await page.locator("#press-button").click({ force: true });
  await expect(page.locator("#press-count")).toHaveAttribute("data-value", "1");
});
