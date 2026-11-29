import { build } from "vite";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const outputFile = path.join(root, "dist/index.html");
const template = await readFile(outputFile, "utf8");
const marker = '<div id="root"></div>';

if (template.split(marker).length !== 2) {
  throw new Error(
    "Expected one empty root in dist/index.html. Run the client build before prerendering.",
  );
}

// Keep the server bundle beside node_modules for dependency resolution, outside
// dist so only browser assets are published. The bundle is removed after use.
const cacheDirectory = path.join(root, ".cache");
await mkdir(cacheDirectory, { recursive: true });
const serverDirectory = await mkdtemp(path.join(cacheDirectory, "prerender-"));

try {
  await build({
    root,
    logLevel: "warn",
    build: {
      ssr: path.join(root, "src/entry-server.jsx"),
      outDir: serverDirectory,
      emptyOutDir: true,
      copyPublicDir: false,
      rollupOptions: {
        output: { entryFileNames: "entry-server.mjs" },
      },
    },
  });

  const { renderHomepage } = await import(
    pathToFileURL(path.join(serverDirectory, "entry-server.mjs")).href
  );
  const markup = renderHomepage();
  if (!markup.includes("<main") || !markup.includes("<h1")) {
    throw new Error("Homepage prerender did not produce the main page content.");
  }

  await writeFile(
    outputFile,
    template.replace(marker, () => `<div id="root">${markup}</div>`),
  );
  console.log("Prerendered the portfolio homepage into dist/index.html.");
} finally {
  await rm(serverDirectory, { recursive: true, force: true });
}
