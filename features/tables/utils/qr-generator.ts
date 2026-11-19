import QRCode from "qrcode";

/**
 * Generates a clean, high-resolution QR code PNG as a base64 Data URL.
 */
export async function generateTableQRCodeDataUrl(
  url: string,
  width = 320
): Promise<string> {
  return await QRCode.toDataURL(url, {
    width,
    margin: 2,
    color: {
      dark: "#1F1A17", // Brand ink color
      light: "#FFFFFF",
    },
    errorCorrectionLevel: "M",
  });
}
