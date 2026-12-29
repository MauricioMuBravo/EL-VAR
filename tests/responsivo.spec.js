// Pruebas del diseño en celular y tableta. Ejecuta: npx playwright test
const { test, expect } = require("@playwright/test");
const path = require("path");
const { pathToFileURL } = require("url");

const PAGINA = pathToFileURL(path.join(__dirname, "..", "index.html")).href;

test.describe("celular", () => {
  // test.use cambia el navegador solo para las pruebas de este bloque
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("el acta está en su propia pestaña", async ({ page }) => {
    await page.goto(PAGINA);
    await expect(page.locator("#pActa")).toBeHidden();

    await page.getByRole("tab", { name: "Acta" }).click();

    await expect(page.locator("#pActa")).toBeVisible();
    await expect(page.locator("#pOff")).toBeHidden();
  });

  test("la página no se sale de lado", async ({ page }) => {
    await page.goto(PAGINA);
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(ancho).toBeLessThanOrEqual(390);
  });
});

test.describe("tableta", () => {
  test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true });

  test("muestra los dos paneles sin pestañas", async ({ page }) => {
    await page.goto(PAGINA);
    await expect(page.getByRole("tab", { name: "Acta" })).toBeHidden();
    await expect(page.locator("#pOff")).toBeVisible();
    await expect(page.locator("#pActa")).toBeVisible();
  });
});
