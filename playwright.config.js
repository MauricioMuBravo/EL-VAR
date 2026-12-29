// Configuración de las pruebas. La carpeta tests/ tiene los archivos .spec.js
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  reporter: [["list"], ["html", { open: "never" }]],
  use: { browserName: "chromium" },
});
