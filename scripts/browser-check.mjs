import { existsSync } from "node:fs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const base =
  process.argv.find((arg) => arg.startsWith("--url="))?.slice(6) ||
  process.env.APP_URL ||
  "http://localhost:3016/";
const chromePath =
  process.env.CHROME_PATH ||
  (existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : "");
const browser = await chromium.launch({
  headless: true,
  ...(chromePath ? { executablePath: chromePath } : {}),
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  acceptDownloads: true,
});
const page = await context.newPage();
const errors = [];
const failed = [];
const remote = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("requestfailed", (r) => failed.push(r.url()));
page.on("request", (r) => {
  if (!r.url().startsWith(base) && !r.url().startsWith("data:"))
    remote.push(r.url());
});
await mkdir("docs/screenshots", { recursive: true });
try {
  await page.goto(base);
  await page
    .getByRole("heading", { name: "One atlas, three perspectives" })
    .waitFor();
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  await page.screenshot({
    path: "docs/screenshots/panoramica.png",
    fullPage: true,
  });
  await page
    .getByRole("combobox", { name: "Language", exact: true })
    .selectOption("it");
  assert.equal(new URL(page.url()).searchParams.get("lang"), "it");
  await page.reload();
  await page
    .getByRole("heading", { name: "Un atlante, tre percorsi" })
    .waitFor();

  console.log("PASS overview");
  await page
    .getByRole("link")
    .filter({
      has: page.getByRole("heading", { name: "Diabete", exact: true }),
    })
    .click();
  await page.getByRole("application").waitFor();
  assert.match(await page.locator(".stat").innerText(), /Italia/);
  await page.locator(".filters select").nth(1).selectOption("FRA");
  await page.getByRole("spinbutton", { name: "Inizio periodo" }).fill("2010");
  await page.getByRole("spinbutton", { name: "Fine periodo" }).fill("2020");
  await page.keyboard.press("Tab");
  assert.match(await page.locator(".stat").innerText(), /2020/);
  assert.equal(new URL(page.url()).searchParams.get("countries"), "FRA");
  await page.getByRole("button", { name: "Salva vista", exact: true }).click();
  assert.match(await page.locator(".notice").innerText(), /salvata/);
  const shared = page.url();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Condividi", exact: true }).click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    shared,
  );
  await page.reload();
  await page.locator(".stat").waitFor();
  assert.equal(page.url(), shared);
  assert.match(await page.locator(".stat").innerText(), /Francia/);
  assert.equal(
    await page.getByRole("button", { name: "Salvata", exact: true }).count(),
    1,
  );
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Esporta CSV" }).click();
  const download = await downloaded;
  assert.match(download.suggestedFilename(), /health-atlas-diabetes/);
  const stream = await download.createReadStream();
  let csv = "";
  for await (const c of stream) csv += c;
  assert.match(csv, /Francia/);
  assert.match(csv, /2020/);
  assert.match(csv, /limite_inferiore/);
  console.log("PASS diabetes, filters, CSV, favourites and URL");
  await page.getByRole("button", { name: "COVID-19 Storico" }).click();
  await page.locator(".filters select").first().selectOption("deaths");
  for (const mode of ["daily", "weekly", "average", "cumulative"]) {
    await page.locator(".filters select").last().selectOption(mode);
    await page.getByRole("application").waitFor();
    assert.ok((await page.locator("tbody tr").count()) > 0);
  }
  console.log("PASS COVID indicator and four transformations");
  await page.getByRole("button", { name: "Tubercolosi Annuale" }).click();
  assert.match(await page.locator(".stat").innerText(), /100.000/);
  await page.getByRole("link", { name: "Confronta", exact: true }).click();
  for (const name of ["Italia", "Germania", "Spagna"])
    await page.getByRole("checkbox", { name, exact: true }).check();
  assert.equal(await page.locator(".stat").count(), 4);
  assert.ok(
    await page
      .getByRole("checkbox", { name: "Brasile", exact: true })
      .isDisabled(),
  );
  await page
    .getByRole("combobox", { name: "Lingua", exact: true })
    .selectOption("en");
  await page.screenshot({
    path: "docs/screenshots/confronto.png",
    fullPage: true,
  });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page
    .getByRole("combobox", { name: "Language", exact: true })
    .selectOption("it");
  console.log("PASS TB and four-country comparison");
  await page.getByRole("application").focus();
  await page.keyboard.press("ArrowRight");
  assert.ok(await page.locator(".recharts-tooltip-wrapper").isVisible());
  await page.getByRole("link", { name: "Panoramica", exact: true }).click();
  await page.getByRole("button", { name: /Diabete · FRA/ }).click();
  assert.match(await page.locator(".stat").innerText(), /Francia/);
  await page
    .getByRole("link", { name: "Fonti e metodologia", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Fonti e metodologia", exact: true })
    .waitFor();
  assert.match(
    await page.locator("main").innerText(),
    /NCD_DIABETES_PREVALENCE_AGESTD/,
  );
  console.log("PASS favourite restoration and sources");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("link", { name: "Esplora", exact: true }).click();
  await page.getByRole("application").waitFor();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page
    .getByRole("combobox", { name: "Lingua", exact: true })
    .selectOption("en");
  await page.screenshot({
    path: "docs/screenshots/mobile.png",
    fullPage: true,
  });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page
    .getByRole("combobox", { name: "Language", exact: true })
    .selectOption("it");
  await page.getByRole("button", { name: "COVID-19 Storico" }).click();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.getByRole("link", { name: "Confronta", exact: true }).click();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.getByRole("link", { name: "Panoramica", exact: true }).click();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  console.log("PASS mobile without page overflow");
  // Block official remote sources while loading the local, production-capable application.
  await context.route(
    /https:\/\/(ghoapi|raw\.githubusercontent|www\.who|data\.who)/,
    (route) => route.abort(),
  );
  await page.goto(shared);
  await page.locator(".stat").waitFor();
  assert.match(await page.locator(".stat").innerText(), /Francia/);
  assert.deepEqual(errors, []);
  assert.deepEqual(failed, []);
  assert.deepEqual(remote, []);
  console.log("PASS without remote sources, console errors or failed requests");
  await page.goto(
    base +
      "?page=explore&disease=covid&indicator=cases&countries=ITA&start=2020-01-22&end=2020-01-22&mode=daily",
  );
  await page
    .getByText("Nessun risultato per questo intervallo.", { exact: false })
    .waitFor();
  await context.route("**/data/covid.json", (route) =>
    route.fulfill({ status: 503, body: "Unavailable" }),
  );
  await page.reload();
  await page.getByRole("heading", { name: "Dati non disponibili" }).waitFor();
  await context.unroute("**/data/covid.json");
  await page.getByRole("button", { name: "Riprova", exact: true }).click();
  await page
    .getByText("Nessun risultato per questo intervallo.", { exact: false })
    .waitFor();
  await page.goto(base + "?page=compare&disease=tb&countries=ITA,FRA,DEU,ESP");
  await page.locator(".stat").first().waitFor();
  assert.equal(await page.locator(".stat").count(), 4);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.setViewportSize({ width: 320, height: 750 });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.keyboard.press("Tab");
  assert.ok(
    await page.evaluate(() => document.activeElement !== document.body),
  );
  console.log(
    "PASS empty state, error and retry, four countries at 320px and keyboard",
  );

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(
    base +
      "?page=explore&disease=diabetes&countries=FRA&start=2010&end=2020&lang=en",
  );
  await page
    .getByRole("heading", { name: "Explore the data", exact: true })
    .waitFor();
  assert.match(await page.locator(".stat").innerText(), /France/);
  assert.match(
    await page.locator(".stat").innerText(),
    /% of adults aged 18\+/,
  );
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  const enDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV", exact: true }).click();
  let englishCSV = "";
  for await (const chunk of await (await enDownload).createReadStream())
    englishCSV += chunk;
  assert.match(englishCSV, /"country";"code";"observation_date"/);
  assert.match(englishCSV, /"France"/);
  assert.match(englishCSV, /% of adults aged 18\+/);
  await page
    .getByRole("link", { name: "Sources and methodology", exact: true })
    .click();
  assert.match(
    await page.locator("main").innerText(),
    /Age-standardised prevalence/,
  );
  assert.match(
    await page.locator("main").innerText(),
    /All ages · both sexes · crude rate/,
  );
  await page.goto(base);
  await page
    .getByRole("heading", { name: "One atlas, three perspectives" })
    .waitFor();
  assert.equal(
    await page
      .getByRole("combobox", { name: "Language", exact: true })
      .inputValue(),
    "en",
  );
  assert.deepEqual(
    errors.filter((e) => !e.includes("503")),
    [],
  );
  await page.setViewportSize({ width: 320, height: 750 });
  await page.getByRole("link", { name: "Compare", exact: true }).click();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  console.log(
    "PASS English default, language switching, persistence, URL precedence, metadata and CSV",
  );
} finally {
  await browser.close();
}
