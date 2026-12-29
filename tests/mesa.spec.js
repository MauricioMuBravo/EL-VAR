// Pruebas de la Mesa VAR. Ejecuta: npx playwright test
const { test, expect } = require("@playwright/test");
const path = require("path");
const { pathToFileURL } = require("url");

const PAGINA = pathToFileURL(path.join(__dirname, "..", "index.html")).href;

// Se ejecuta antes de cada prueba. Cada una abre un navegador limpio, sin acta guardada.
test.beforeEach(async ({ page }) => {
  await page.goto(PAGINA);
});

// 1. Lo más simple: abrir la página y revisar un texto.
test("la jugada de ejemplo marca posición adelantada", async ({ page }) => {
  await expect(page.locator("#res")).toHaveText("Posición adelantada");
  await expect(page.locator("#why")).toContainText("0.80 m");
});

// 2. Preparar, actuar y comprobar.
test("un equipo se queda sin revisiones después de perder dos", async ({ page }) => {
  const seMantiene = page.getByRole("button", { name: "Se mantiene la decisión" });

  await seMantiene.click();
  await seMantiene.click();

  await expect(page.locator("#left")).toHaveText("Revisiones: Local 0, Visitante 2");
  await expect(seMantiene).toBeDisabled();
});

// 3. Esta FALLA a propósito: encontró un error real de la página.
test("no acepta el minuto 500", async ({ page }) => {
  await page.getByLabel("Minuto").fill("500");
  await page.getByRole("button", { name: "Se mantiene la decisión" }).click();

  await expect(page.locator("#log")).not.toContainText("500");
});

// 4 y 5. Te tocan a ti. Cambia test.fixme por test y escribe el contenido.
test.fixme("deshacer devuelve la revisión perdida", async ({ page }) => {
  // Pista: el botón se llama 'Deshacer la última'.
});

test.fixme("el equipo conserva su revisión si la decisión cambia", async ({ page }) => {
  // Pista: el botón se llama 'Se cambia la decisión'.
});
