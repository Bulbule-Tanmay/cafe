/**
 * HTML and JSON-LD Security Utilities
 * Prevents stored and reflected XSS when rendering JSON in script tags.
 */

const ESCAPE_LOOKUP: Record<string, string> = {
  "&": "\\u0026",
  ">": "\\u003e",
  "<": "\\u003c",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

const ESCAPE_REGEX = /[&><\u2028\u2029]/g;

/**
 * Safely serializes an object to JSON for embedding inside a <script> tag.
 * Neutralizes HTML-breaking characters (<, >, &, U+2028, U+2029).
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(
    ESCAPE_REGEX,
    (match) => ESCAPE_LOOKUP[match] || match
  );
}
