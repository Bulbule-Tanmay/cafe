import QRCode from "qrcode";
import { unstable_cache } from "next/cache";

const qrMemoryCache = new Map<string, string>();

async function renderQRCode(url: string, width: number): Promise<string> {
  return await QRCode.toDataURL(url, {
    width,
    margin: 2,
    color: {
      dark: "#0f1a0c", // Brand ink color
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "M",
  });
}

const getCachedTableQRCode = unstable_cache(
  async (url: string, width: number): Promise<string> => {
    return await renderQRCode(url, width);
  },
  ["table-qr-code"],
  { revalidate: 86400 } // 24 hours
);

/**
 * Generates a clean, high-resolution QR code PNG as a base64 Data URL.
 * Cached in-memory and via Next.js unstable_cache to prevent CPU-heavy re-generation
 * on every dashboard page view.
 */
export async function generateTableQRCodeDataUrl(
  url: string,
  width = 320
): Promise<string> {
  const cacheKey = `${url}:${width}`;
  const memoryHit = qrMemoryCache.get(cacheKey);
  if (memoryHit) {
    return memoryHit;
  }

  try {
    const dataUrl = await getCachedTableQRCode(url, width);
    qrMemoryCache.set(cacheKey, dataUrl);
    return dataUrl;
  } catch {
    // Fallback if unstable_cache is unavailable (e.g. CLI unit test suite)
    const dataUrl = await renderQRCode(url, width);
    qrMemoryCache.set(cacheKey, dataUrl);
    return dataUrl;
  }
}
