// Exported offline previews supply Blob URLs.
export function publicAsset(path) {
  return (
    globalThis.__PORTFOLIO_ASSETS__?.[path] ??
    `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`
  );
}
