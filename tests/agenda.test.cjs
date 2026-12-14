const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const url = pathToFileURL(path.resolve(__dirname, "../index.html")).href;
let browser;

before(async () => {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL, headless: true });
});
after(async () => browser?.close());

for (const width of [375, 1320]) {
  test("Ciclo de una entrega con " + width + " px de ancho", async t => {
    const page = await browser.newPage({ viewport: { width, height: 890 }, locale: "es-MX" });
    t.after(() => page.close());
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", err => errors.push(err.message));
    await page.goto(url);
    const rows = page.locator("#tasks li");
    const initial = await rows.count();
    assert.ok(initial > 0);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

    await page.getByRole("button", { name: "Nueva tarea" }).click();
    await page.getByLabel("Tarea", { exact: true }).fill("Preparar la defensa");
    await page.getByLabel("Materia", { exact: true }).fill("Proyecto");
    await page.getByLabel("Fecha de entrega").fill("2027-01-31");
    await page.getByRole("button", { name: "Guardar" }).click();
    const task = rows.filter({ hasText: "Preparar la defensa" });
    await task.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Pendientes" }).click();
    assert.equal(await task.count(), 0);
    await page.getByRole("button", { name: "Listas" }).click();
    await task.getByRole("button").click();
    await page.getByLabel("Tarea", { exact: true }).fill("Defensa del proyecto");
    await page.getByRole("button", { name: "Guardar" }).click();

    await page.reload();
    const edited = rows.filter({ hasText: "Defensa del proyecto" });
    assert.equal(await edited.getByRole("checkbox").isChecked(), true);
    await edited.getByRole("button").click();
    page.once("dialog", dialog => dialog.dismiss());
    await page.getByRole("button", { name: "Eliminar" }).click();
    assert.equal(await edited.count(), 1);
    page.once("dialog", dialog => dialog.accept());
    await page.getByRole("button", { name: "Eliminar" }).click();
    await page.reload();
    assert.equal(await rows.count(), initial);
    assert.equal(await edited.count(), 0);
    assert.deepEqual(errors, []);
  });
}
