/**
 * Table QR Standee Card Canvas Generator
 * Produces ultra-sharp, high-DPI (1200 x 1800 px @ 300 DPI equivalent) branded
 * table tent cards suitable for acrylic table stands, table stickers, and printing.
 *
 * Includes:
 * - Color theme palettes (Terracotta Signature, Warm Linen, Midnight Noir)
 * - Café / Restaurant branding
 * - Prominent Table Number / Label & Section
 * - Centered scannable high-contrast QR code
 * - 3-step diner ordering instructions in clean typography
 * - Official Cryemic POS & QR platform co-branding
 */

export type TableCardTheme = "terracotta" | "linen" | "midnight";

export interface TableCardOptions {
  restaurantName: string;
  restaurantSlug: string;
  tableLabel: string;
  tableSlug: string;
  tableSection?: string | null;
  qrDataUrl: string;
  fullUrl: string;
  theme?: TableCardTheme;
  wifiDetails?: string | null;
}

export interface ThemeConfig {
  name: string;
  badgeLabel: string;
  bgGradient?: [string, string];
  bgSolid: string;
  textColor: string;
  textMuted: string;
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  tableBadgeBg: string;
  tableBadgeText: string;
  accent: string;
  stepsBg: string;
  stepsBorder: string;
  stepsTitle: string;
  stepsSub: string;
  footerDivider: string;
  footerMuted: string;
  outerBorder: string;
}

export const THEMES: Record<TableCardTheme, ThemeConfig> = {
  terracotta: {
    name: "Terracotta Sunset (Signature)",
    badgeLabel: "Terracotta",
    bgGradient: ["#B8402A", "#852514"],
    bgSolid: "#B8402A",
    textColor: "#FFFFFF",
    textMuted: "rgba(255, 255, 255, 0.88)",
    cardBg: "#FFFFFF",
    cardBorder: "#E7DFD3",
    cardShadow: "rgba(0, 0, 0, 0.18)",
    tableBadgeBg: "#FFDE8A", // Warm gold / amber
    tableBadgeText: "#1F1A17",
    accent: "#E0A526",
    stepsBg: "rgba(255, 255, 255, 0.14)",
    stepsBorder: "rgba(255, 255, 255, 0.3)",
    stepsTitle: "#FFFFFF",
    stepsSub: "rgba(255, 255, 255, 0.85)",
    footerDivider: "rgba(255, 255, 255, 0.25)",
    footerMuted: "rgba(255, 255, 255, 0.78)",
    outerBorder: "rgba(255, 255, 255, 0.2)",
  },
  linen: {
    name: "Warm Linen (Café Minimalist)",
    badgeLabel: "Linen",
    bgSolid: "#FAF7F2",
    textColor: "#1F1A17",
    textMuted: "#6F655C",
    cardBg: "#FFFFFF",
    cardBorder: "#E7DFD3",
    cardShadow: "rgba(31, 26, 23, 0.08)",
    tableBadgeBg: "#B8402A",
    tableBadgeText: "#FFFFFF",
    accent: "#B8402A",
    stepsBg: "#FFFFFF",
    stepsBorder: "#E7DFD3",
    stepsTitle: "#1F1A17",
    stepsSub: "#6F655C",
    footerDivider: "#E7DFD3",
    footerMuted: "#6F655C",
    outerBorder: "#E7DFD3",
  },
  midnight: {
    name: "Midnight Espresso (Noir)",
    badgeLabel: "Midnight",
    bgGradient: ["#181513", "#0E0C0B"],
    bgSolid: "#181513",
    textColor: "#FFFFFF",
    textMuted: "rgba(255, 255, 255, 0.82)",
    cardBg: "#FFFFFF",
    cardBorder: "rgba(224, 165, 38, 0.35)",
    cardShadow: "rgba(0, 0, 0, 0.4)",
    tableBadgeBg: "#E0A526",
    tableBadgeText: "#181513",
    accent: "#E0A526",
    stepsBg: "rgba(255, 255, 255, 0.07)",
    stepsBorder: "rgba(224, 165, 38, 0.3)",
    stepsTitle: "#FFFFFF",
    stepsSub: "rgba(255, 255, 255, 0.75)",
    footerDivider: "rgba(255, 255, 255, 0.15)",
    footerMuted: "rgba(255, 255, 255, 0.65)",
    outerBorder: "rgba(224, 165, 38, 0.25)",
  },
};

export const ORDER_STEPS = [
  {
    num: "1",
    title: "SCAN QR",
    desc: "Open phone camera",
  },
  {
    num: "2",
    title: "PICK ITEMS",
    desc: "Browse & customise",
  },
  {
    num: "3",
    title: "ORDER & PAY",
    desc: "Instant UPI or cash",
  },
];

/**
 * Draws a rounded rectangle path with broad fallback support
 */
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  if (typeof ctx.roundRect === "function") {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Safely loads an image from data URL or image source
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Wraps text into lines based on canvas maxWidth
 */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = words[0] || "";

  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    const width = ctx.measureText(currentLine + " " + word).width;
    if (width < maxWidth) {
      currentLine += " " + word;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

/**
 * Renders the complete, high-resolution standee card to an HTML5 canvas.
 * Dimensions: 1200 x 1800 px (standard 2:3 aspect ratio, 300 DPI for 4" x 6" prints)
 */
export async function renderTableCardToCanvas(
  options: TableCardOptions
): Promise<HTMLCanvasElement> {
  if (typeof document === "undefined") {
    throw new Error("renderTableCardToCanvas can only run in a browser environment");
  }

  // Ensure fonts are ready before drawing
  if ("fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Font loading failure fallback
    }
  }

  const canvas = document.createElement("canvas");
  const WIDTH = 1200;
  const HEIGHT = 1800;
  canvas.width = WIDTH;
  canvas.height = HEIGHT;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get 2D canvas context");
  }

  const themeKey = options.theme || "terracotta";
  const theme = THEMES[themeKey] || THEMES.terracotta;

  // 1. Fill Background
  if (theme.bgGradient) {
    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    grad.addColorStop(0, theme.bgGradient[0]);
    grad.addColorStop(1, theme.bgGradient[1]);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = theme.bgSolid;
  }
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Decorative ambient circles in background
  if (themeKey === "terracotta" || themeKey === "midnight") {
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.beginPath();
    ctx.arc(WIDTH - 100, 180, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(120, HEIGHT - 220, 240, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Outer Framed Border (stationery aesthetic)
  const outerPad = 36;
  drawRoundedRect(
    ctx,
    outerPad,
    outerPad,
    WIDTH - outerPad * 2,
    HEIGHT - outerPad * 2,
    44
  );
  ctx.strokeStyle = theme.outerBorder;
  ctx.lineWidth = 3;
  ctx.stroke();

  // 3. Top Header Badge: "DINE-IN ORDERING"
  const pillY = 90;
  const pillHeight = 44;
  const pillWidth = 320;
  const pillX = (WIDTH - pillWidth) / 2;

  drawRoundedRect(ctx, pillX, pillY, pillWidth, pillHeight, 22);
  ctx.fillStyle =
    themeKey === "linen" ? "rgba(184, 64, 42, 0.12)" : "rgba(255, 255, 255, 0.18)";
  ctx.fill();
  ctx.strokeStyle =
    themeKey === "linen" ? "rgba(184, 64, 42, 0.3)" : "rgba(255, 255, 255, 0.32)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 18px 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillStyle = themeKey === "linen" ? "#B8402A" : "#FFFFFF";
  ctx.fillText("DINE-IN ORDERING", WIDTH / 2, pillY + pillHeight / 2 + 1);

  // 4. Shop Name & Subtitle
  const shopName = options.restaurantName || "Our Café";
  ctx.font = "900 50px 'Bricolage Grotesque', Georgia, -apple-system, sans-serif";
  ctx.fillStyle = theme.textColor;
  ctx.textBaseline = "alphabetic";

  const shopNameLines = wrapText(ctx, shopName, 1000);
  let currentY = 190;
  for (const line of shopNameLines) {
    ctx.fillText(line, WIDTH / 2, currentY);
    currentY += 58;
  }

  // Subtitle
  ctx.font = "500 22px 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillStyle = theme.textMuted;
  ctx.fillText(
    "Scan with your phone camera to view menu & order",
    WIDTH / 2,
    currentY + 6
  );

  // 5. Prominent Table Badge
  const tableBadgeY = currentY + 38;
  const tableText = options.tableSection
    ? `${options.tableLabel.toUpperCase()}  •  ${options.tableSection.toUpperCase()}`
    : options.tableLabel.toUpperCase();

  ctx.font = "900 36px 'Bricolage Grotesque', Georgia, -apple-system, sans-serif";
  const tableTextMetrics = ctx.measureText(tableText);
  const badgeWidth = Math.max(380, tableTextMetrics.width + 80);
  const badgeHeight = 76;
  const badgeX = (WIDTH - badgeWidth) / 2;

  // Badge shadow
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.18)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  drawRoundedRect(ctx, badgeX, tableBadgeY, badgeWidth, badgeHeight, 38);
  ctx.fillStyle = theme.tableBadgeBg;
  ctx.fill();
  ctx.restore();

  // Table label text
  ctx.textBaseline = "middle";
  ctx.fillStyle = theme.tableBadgeText;
  ctx.font = "900 36px 'Bricolage Grotesque', Georgia, -apple-system, sans-serif";
  ctx.fillText(tableText, WIDTH / 2, tableBadgeY + badgeHeight / 2 + 1);

  // 6. Central White QR Card Container (Guarantees 100% scan contrast)
  const qrCardY = tableBadgeY + badgeHeight + 36;
  const qrCardWidth = 860;
  const qrCardHeight = 780;
  const qrCardX = (WIDTH - qrCardWidth) / 2;

  // Shadow for QR card
  ctx.save();
  ctx.shadowColor = theme.cardShadow;
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  drawRoundedRect(ctx, qrCardX, qrCardY, qrCardWidth, qrCardHeight, 36);
  ctx.fillStyle = theme.cardBg;
  ctx.fill();
  ctx.restore();

  // Border for QR card
  drawRoundedRect(ctx, qrCardX, qrCardY, qrCardWidth, qrCardHeight, 36);
  ctx.strokeStyle = theme.cardBorder;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Target cue above QR: "POINT PHONE CAMERA TO SCAN"
  const cueY = qrCardY + 46;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 20px 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillStyle = "#B8402A";
  ctx.fillText("📷  POINT CAMERA TO SCAN  📷", WIDTH / 2, cueY);

  // Draw QR Image
  const qrSize = 540;
  const qrX = (WIDTH - qrSize) / 2;
  const qrY = qrCardY + 86;

  try {
    const qrImg = await loadImage(options.qrDataUrl);
    ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
  } catch (err) {
    console.error("Failed to draw QR image on canvas", err);
  }

  // URL link subtext below QR
  const urlDisplay = options.fullUrl
    .replace(/^https?:\/\//i, "")
    .replace(/\/$/, "");
  ctx.font = "500 18px 'DM Mono', monospace, -apple-system, sans-serif";
  ctx.fillStyle = "#8C827A";
  ctx.fillText(urlDisplay, WIDTH / 2, qrCardY + qrCardHeight - 34);

  // 7. How to Order In 3 Easy Steps (Clean small-font info)
  const stepsY = qrCardY + qrCardHeight + 28;
  const stepsWidth = 980;
  const stepsHeight = 220;
  const stepsX = (WIDTH - stepsWidth) / 2;

  drawRoundedRect(ctx, stepsX, stepsY, stepsWidth, stepsHeight, 24);
  ctx.fillStyle = theme.stepsBg;
  ctx.fill();
  ctx.strokeStyle = theme.stepsBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Steps Header
  ctx.textBaseline = "alphabetic";
  ctx.font = "bold 18px 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillStyle = theme.accent;
  ctx.fillText("HOW TO ORDER IN 3 EASY STEPS", WIDTH / 2, stepsY + 36);

  // 3 Columns for the steps
  const colWidth = stepsWidth / 3;
  const colCenters = [
    stepsX + colWidth * 0.5,
    stepsX + colWidth * 1.5,
    stepsX + colWidth * 2.5,
  ];

  ORDER_STEPS.forEach((step, idx) => {
    const colX = colCenters[idx];
    const rowY = stepsY + 82;

    // Step Number Badge (Circle)
    ctx.save();
    ctx.beginPath();
    ctx.arc(colX, rowY, 18, 0, Math.PI * 2);
    ctx.fillStyle = theme.accent;
    ctx.fill();

    ctx.font = "bold 16px 'DM Sans', -apple-system, sans-serif";
    ctx.fillStyle = themeKey === "midnight" ? "#181513" : "#FFFFFF";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(step.num, colX, rowY);
    ctx.restore();

    // Step Title
    ctx.font = "bold 20px 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillStyle = theme.stepsTitle;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "center";
    ctx.fillText(step.title, colX, rowY + 38);

    // Step Subtext
    ctx.font = "500 16px 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillStyle = theme.stepsSub;
    ctx.fillText(step.desc, colX, rowY + 62);
  });

  // Micro highlight bar below steps
  ctx.font = "600 17px 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillStyle = theme.accent;
  ctx.fillText(
    "⚡ Instant 1-tap browser ordering  •  No app download needed",
    WIDTH / 2,
    stepsY + stepsHeight - 20
  );

  // 8. Official Cryemic POS Co-Branding Footer
  const footerDividerY = HEIGHT - 130;
  const footerX = (WIDTH - 860) / 2;

  ctx.beginPath();
  ctx.moveTo(footerX, footerDividerY);
  ctx.lineTo(WIDTH - footerX, footerDividerY);
  ctx.strokeStyle = theme.footerDivider;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Cryemic Brand text
  ctx.font = "bold 21px 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillStyle = theme.textColor;
  ctx.fillText("POWERED BY CRYEMIC", WIDTH / 2, footerDividerY + 40);

  // Subtitle
  ctx.font = "500 16px 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillStyle = theme.footerMuted;
  ctx.fillText(
    "0% Commission Table Ordering & Café POS  •  cryemic.in",
    WIDTH / 2,
    footerDividerY + 68
  );

  return canvas;
}

/**
 * Downloads the high-resolution standee card PNG directly in the user's browser
 */
export async function downloadTableCard(options: TableCardOptions): Promise<void> {
  const canvas = await renderTableCardToCanvas(options);
  const theme = options.theme || "terracotta";
  const filename = `${options.restaurantSlug}-${options.tableSlug}-standee-${theme}.png`;

  return new Promise<void>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Canvas toBlob failed"));
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      resolve();
    }, "image/png");
  });
}

/**
 * Downloads the raw, isolated QR code PNG (for external graphic designers)
 */
export function downloadRawQRCode(qrDataUrl: string, filename: string): void {
  const a = document.createElement("a");
  a.href = qrDataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Triggers a clean browser print for this individual standee card
 */
export async function printTableCard(options: TableCardOptions): Promise<void> {
  const canvas = await renderTableCardToCanvas(options);
  const dataUrl = canvas.toDataURL("image/png");

  const printWindow = window.open("", "_blank", "width=850,height=1100");
  if (!printWindow) {
    alert("Please allow popups to print the table standee card.");
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${options.restaurantName} - ${options.tableLabel} Standee Card</title>
        <style>
          @page {
            size: 4in 6in;
            margin: 0;
          }
          body {
            margin: 0;
            padding: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #FFFFFF;
            min-height: 100vh;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
          img {
            max-width: 100vw;
            max-height: 100vh;
            width: auto;
            height: auto;
            display: block;
            object-fit: contain;
          }
          @media print {
            body {
              background: none;
            }
            img {
              width: 100%;
              height: 100%;
            }
          }
        </style>
      </head>
      <body>
        <img src="${dataUrl}" alt="${options.tableLabel} Card" onload="window.focus(); window.print();" />
      </body>
    </html>
  `);
  printWindow.document.close();
}
