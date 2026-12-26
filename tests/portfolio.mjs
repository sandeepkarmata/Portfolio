import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import { preview } from "vite";
import { links, repository, email, journey } from "../profile.js";

const errors = [];
const html = await readFile("dist/index.html", "utf8");
const graph = JSON.parse(
  html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1],
)["@graph"];
const media = graph.filter((node) => node["@type"] === "ImageObject");
assert.equal(new Set(media.map((item) => item.contentUrl)).size, 10);
assert.equal(
  graph.find((node) => node["@type"] === "Person").name,
  "Sandeep Karmata",
);
assert.ok(!html.includes("ncc.webp"));
const robots = await readFile("dist/robots.txt", "utf8");
assert.match(robots, /Disallow: .*gallery\/ncc\.webp/);
for (const item of media) {
  assert.ok(
    item.caption &&
      item.name &&
      html.includes('src="./gallery/' + item.contentUrl.split("/").pop() + '"'),
  );
}

const sitemap = await readFile("dist/sitemap.xml", "utf8");
assert.equal(sitemap.match(/<image:loc>/g).length, 10);
assert.ok(!sitemap.includes("ncc.webp"));
for (const item of media) assert.ok(sitemap.includes(item.contentUrl));
const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
assert.ok(sitemap.includes("<loc>" + canonical + "</loc>"));
assert.ok(robots.includes("Sitemap: " + canonical + "sitemap.xml"));
if (!process.env.SITE_URL)
  assert.equal(canonical, "https://sandeepkarmata.vercel.app/");
for (const item of media)
  assert.ok(item.contentUrl.startsWith(canonical + "gallery/"));
const used = new Set();
const server = await preview({
  base: "/Portfolio/",
  preview: { host: "127.0.0.1", open: false },
});
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  const staticPage = await browser.newPage({ javaScriptEnabled: false });
  await staticPage.goto(server.resolvedUrls.local[0]);
  assert.equal(await staticPage.locator("main h1").count(), 1);
  assert.equal(
    await staticPage.locator('img[src*="gallery/"][alt]:not([alt=""])').count(),
    10,
  );
  assert.equal(
    await staticPage.locator("#journey details").count(),
    Object.values(journey).flat().length,
  );
  await staticPage.close();
  for (const [width, hasTouch] of [
    [320, true],
    [390, true],
    [820, true],
    [1366, true],
    [1440, false],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      hasTouch,
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(5000);
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto(server.resolvedUrls.local[0]);
    assert.equal(await page.locator("img[title], [title] img").count(), 0);
    if (hasTouch) await page.locator(".guitar").waitFor({ state: "detached" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images, (img) => {
          img.loading = "eager";
          return img.decode();
        }),
      );
    });
    const result = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      invalid: [...document.links]
        .filter((a) =>
          a.hash
            ? !document.getElementById(a.hash.slice(1))
            : a.target !== "_blank" ||
              !a.relList.contains("noopener") ||
              !["https:", "mailto:"].includes(a.protocol),
        )
        .map((a) => a.href),
      links: [...document.links].map((a) => a.href),
      media: [...document.images]
        .map((img) => img.src)
        .filter((url) => url.includes("/gallery/"))
        .map((url) => url.split("/").pop()),
    }));
    assert.equal(result.overflow, 0);
    assert.deepEqual(result.invalid, []);
    for (const link of [
      ...Object.values(links).filter(Boolean),
      repository,
      "mailto:" + email,
    ])
      assert.ok(result.links.includes(link), link);
    for (const name of result.media) used.add(name);
    for (const name of ["ncc.webp", "guitar.webp"])
      assert.equal(result.media.includes(name), !hasTouch);
    if (width < 760) {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.locator(".portrait.in-view").waitFor();
      await page
        .locator(".speaker")
        .evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      await page.locator(".speaker.in-view").waitFor();
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector(".speaker img")).filter ===
          "grayscale(0)",
      );
      assert.equal(
        await page
          .locator(".speaker img")
          .evaluate((img) => getComputedStyle(img).filter),
        "grayscale(0)",
      );
      await page.evaluate(() =>
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: "instant",
        }),
      );
      await page.locator(".speaker.in-view").waitFor({ state: "detached" });
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector(".speaker img")).filter ===
          "grayscale(1)",
      );
      assert.equal(
        await page
          .locator(".speaker img")
          .evaluate((img) => getComputedStyle(img).filter),
        "grayscale(1)",
      );
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.click("header button");
      await page.keyboard.press("Tab");
      assert.equal(await page.locator("nav a:focus").count(), 1);
      await page.keyboard.press("Escape");
      assert.equal(await page.locator("header button:focus").count(), 1);
    }
    await page.click(".cta");
    assert.equal(new URL(page.url()).hash, "#contact");
    for (const [name, entries] of Object.entries(journey)) {
      await page.getByRole("button", { name, exact: true }).click();
      assert.equal(
        await page.locator("#journey details:visible").count(),
        entries.length,
      );
    }
    for (const selector of ["#skills", "#projects", "#journey"]) {
      await page
        .locator(selector + " summary:visible")
        .first()
        .click();
      assert.equal(await page.locator(selector + " details[open]").count(), 1);
    }
    assert.equal(await page.locator(".posters button").count(), 5);
    await page.click(".art");
    await page.click('[aria-label="Zoom in"]');
    await page.click('[aria-label="Reset zoom"]');
    await page.click('[aria-label="Next image"]');
    await page.getByText("2 / 5 · Make It Happen").waitFor();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.click('[aria-label="Download design"]'),
    ]);
    assert.deepEqual(
      await readFile(await download.path()),
      await readFile("public/gallery/make-it-happen.webp"),
    );
    await page.keyboard.press("Escape");
    await page.locator(".pswp").waitFor({ state: "detached" });
    console.log(width, "passed");
    await page.close();
  }
  assert.deepEqual(errors, []);
  assert.deepEqual([...used].sort(), (await readdir("dist/gallery")).sort());
  for (const name of used) {
    const bytes = await readFile("dist/gallery/" + name);
    assert.equal(bytes.subarray(8, 12).toString(), "WEBP");
    for (const tag of ["EXIF", "XMP "]) assert.ok(!bytes.includes(tag), name);
  }
} finally {
  await browser?.close();
  await server.close();
}
