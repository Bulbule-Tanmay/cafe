import QRCode from "qrcode";

export interface GenerateUPIParams {
  upiId: string;
  payeeName: string;
  amount: number;
  note?: string;
  transactionRef?: string;
}

/**
 * Builds the standard NPCI UPI payment deep link string.
 * Example: upi://pay?pa=cafemocha@okaxis&pn=Cafe%20Mocha&am=536.00&cu=INR&tn=Bill%2314
 */
export function buildUPILink(params: GenerateUPIParams): string {
  const { upiId, payeeName, amount, note, transactionRef } = params;

  const url = new URL("upi://pay");
  url.searchParams.set("pa", upiId.trim());
  url.searchParams.set("pn", payeeName.trim());
  url.searchParams.set("am", amount.toFixed(2));
  url.searchParams.set("cu", "INR");

  if (note) {
    url.searchParams.set("tn", note.trim());
  }

  if (transactionRef) {
    url.searchParams.set("tr", transactionRef.trim());
  }

  return url.toString();
}

/**
 * Generates a clean PNG DataURL for displaying the UPI QR code on the counter terminal.
 */
export async function generateUPIQRCodeDataUrl(
  params: GenerateUPIParams,
  options?: { size?: number }
): Promise<string> {
  const upiString = buildUPILink(params);

  return QRCode.toDataURL(upiString, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: options?.size || 320,
    color: {
      dark: "#0f1a0c",
      light: "#FFFFFF",
    },
  });
}
