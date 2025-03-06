import { readFile, writeFile } from "fs/promises";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, "../_public"); // Upewnij się, że katalog jest poprawny!
const manifestPath = join(publicDir, "manifest.json");

const buildDir = join(__dirname, "../dist"); // Upewnij się, że katalog jest poprawny!
const indexPath = join(buildDir, "index.html");

try {
    const timestamp = new Date().getTime();

    // Aktualizacja `manifest.json`
    let manifestData = await readFile(manifestPath, "utf8");
    let manifestJson = JSON.parse(manifestData);

    manifestJson.start_url = `/?v=${timestamp}`;

    await writeFile(manifestPath, JSON.stringify(manifestJson, null, 2), "utf8");

    console.log(`✅ Zmieniono start_url w manifest.json: ${manifestJson.start_url}`);

    // Aktualizacja `index.html` – dodanie `?v=timestamp` do `manifest.json`
    let indexData = await readFile(indexPath, "utf8");

    let updatedIndex = indexData.replace(
        /<link rel="manifest" href="\/manifest\.json(\?v=\d+)?"/,
        `<link rel="manifest" href="/manifest.json?v=${timestamp}"`
    );

    await writeFile(indexPath, updatedIndex, "utf8");

    console.log(`✅ Dodano wersjonowanie do manifest.json w index.html: ${timestamp}`);
} catch (err) {
    console.error("❌ Błąd:", err);
}
