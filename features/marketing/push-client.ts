export type PushBrowserKind =
  | "samsung_internet"
  | "chrome"
  | "in_app"
  | "ios_safari"
  | "other";

export interface PushBrowserInfo {
  browser: PushBrowserKind;
  isSamsungInternet: boolean;
  isInApp: boolean;
  isIOS: boolean;
  isAndroid: boolean;
}

export interface PushSupportFlags {
  hasNotification: boolean;
  hasServiceWorker: boolean;
  hasPushManager: boolean;
  isInApp: boolean;
}

export const PUSH_SETUP_TIMEOUT_MS = 10_000;

const IN_APP_UA_RE =
  /FBAN|FBAV|Instagram|WhatsApp|Line\/|Snapchat|Twitter|LinkedInApp|GSA\/|;\s*wv\)|WebView/i;

export function detectPushBrowser(userAgent: string): PushBrowserInfo {
  const ua = userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isSamsungInternet = /SamsungBrowser/i.test(ua);
  const isInApp = IN_APP_UA_RE.test(ua);

  let browser: PushBrowserKind = "other";
  if (isInApp) {
    browser = "in_app";
  } else if (isSamsungInternet) {
    browser = "samsung_internet";
  } else if (isIOS && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua)) {
    browser = "ios_safari";
  } else if (/Chrome|CriOS/i.test(ua) && !/Edg|OPR/i.test(ua)) {
    browser = "chrome";
  }

  return {
    browser,
    isSamsungInternet,
    isInApp,
    isIOS,
    isAndroid,
  };
}

export function getBrowserInfoFromWindow(): PushBrowserInfo {
  if (typeof window === "undefined") {
    return {
      browser: "other",
      isSamsungInternet: false,
      isInApp: false,
      isIOS: false,
      isAndroid: false,
    };
  }
  return detectPushBrowser(window.navigator.userAgent);
}

export function isPushSupported(flags?: PushSupportFlags): boolean {
  if (flags) {
    return (
      flags.hasNotification &&
      flags.hasServiceWorker &&
      flags.hasPushManager &&
      !flags.isInApp
    );
  }
  if (typeof window === "undefined") return false;
  const info = getBrowserInfoFromWindow();
  return (
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    !info.isInApp
  );
}

export function getChromeIntentUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    const scheme = parsed.protocol.slice(0, -1);
    const target = `${parsed.host}${parsed.pathname}${parsed.search}${parsed.hash}`;
    return `intent://${target}#Intent;scheme=${scheme};package=com.android.chrome;end`;
  } catch {
    return null;
  }
}

export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label: string
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${Math.round(timeoutMs / 1000)} seconds.`));
    }, timeoutMs);

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export function logPushFailure(
  context: {
    reason: string;
    browser: string;
    permission: string;
  },
  err?: unknown
): void {
  const errorMessage =
    err instanceof Error ? err.message : err ? String(err) : null;
  console.warn("[push] failure", {
    browser: context.browser,
    permission: context.permission,
    reason: context.reason,
    error: errorMessage,
  });
}
