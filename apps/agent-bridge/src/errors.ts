/**
 * Stable error taxonomy shared by the library, the `todo` CLI and the MCP server.
 *
 * Callers must be able to branch on `code` alone, so every failure crossing the
 * library boundary is normalised into a `BridgeError`.
 */
export type BridgeErrorCode =
  | "CONFIG_MISSING"
  | "AUTH_FAILED"
  | "UNAUTHORIZED"
  | "NETWORK_ERROR"
  | "REMOTE_INVALID"
  | "REMOTE_NOT_FOUND"
  | "ENCRYPTED_OR_INVALID_REMOTE"
  | "CONFLICT"
  | "NOT_FOUND"
  | "INVALID_INPUT"
  | "USER_DECLINED"
  | "CONFIRMATION_UNSUPPORTED"
  | "INTERNAL";

/**
 * The exact remediation text required by the product spec. The CLI and MCP
 * surface this verbatim so users know how to enable WebDAV instead of only
 * seeing an error code.
 */
export const CONFIG_MISSING_MESSAGE =
  "AI todo maintenance requires WebDAV sync. Enable WebDAV in the app's sync settings, then set TODO_WEBDAV_URL, TODO_WEBDAV_USER and TODO_WEBDAV_PASSWORD.";

/** Actionable message for remote documents that are not plain JSON. */
export const ENCRYPTED_REMOTE_MESSAGE =
  "The remote todo document is not plain JSON. End-to-end encrypted sync is not supported by the AI bridge; disable encryption in the app's sync settings, sync once from the app, and retry.";

/**
 * Strip embedded credentials from a URL before it appears in an error message
 * or a `BridgeError.url`.
 *
 * Credentials normally travel in their own environment variables, but a user
 * can still put `user:password@` in `TODO_WEBDAV_URL`; errors must never echo it.
 */
export function redactUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (!parsed.username && !parsed.password) return url;
    parsed.username = "";
    parsed.password = "";
    return parsed.toString();
  } catch {
    return url;
  }
}

/** Matches `scheme://userinfo@` in free-form text (error details, causes). */
const URL_CREDENTIALS = /([a-z][a-z0-9+.-]*:\/\/)[^/?#\s]+@/gi;

/**
 * Remove credentials from any URL embedded in free-form text such as an
 * underlying error message, which may echo a request URL verbatim.
 */
export function redactCredentials(text: string): string {
  return text.replace(URL_CREDENTIALS, "$1");
}

/** Process exit codes consumed by the CLI (see the task design table). */
const EXIT_CODES: Record<BridgeErrorCode, number> = {
  CONFIG_MISSING: 2,
  INVALID_INPUT: 2,
  NOT_FOUND: 2,
  USER_DECLINED: 2,
  CONFIRMATION_UNSUPPORTED: 2,
  CONFLICT: 3,
  REMOTE_INVALID: 4,
  REMOTE_NOT_FOUND: 4,
  ENCRYPTED_OR_INVALID_REMOTE: 4,
  AUTH_FAILED: 5,
  UNAUTHORIZED: 5,
  NETWORK_ERROR: 5,
  INTERNAL: 1,
};

export interface BridgeErrorOptions {
  /** Remote document URL (never includes credentials). */
  url?: string;
  cause?: unknown;
}

export class BridgeError extends Error {
  readonly code: BridgeErrorCode;
  readonly url: string | undefined;

  constructor(code: BridgeErrorCode, message: string, options: BridgeErrorOptions = {}) {
    super(message);
    this.name = "BridgeError";
    this.code = code;
    this.url = options.url;
    this.cause = options.cause;
  }

  get exitCode(): number {
    return EXIT_CODES[this.code];
  }
}

export function exitCodeFor(code: BridgeErrorCode): number {
  return EXIT_CODES[code];
}

export function isBridgeError(value: unknown): value is BridgeError {
  return value instanceof BridgeError;
}

/**
 * Wrap an unknown thrown value into a `BridgeError`. Existing `BridgeError`
 * instances are returned untouched so status mapping is never lost.
 */
export function toBridgeError(
  error: unknown,
  fallbackCode: BridgeErrorCode,
  fallbackMessage: string,
  url?: string,
): BridgeError {
  if (isBridgeError(error)) return error;
  const detail = error instanceof Error ? error.message : String(error);
  return new BridgeError(
    fallbackCode,
    redactCredentials(`${fallbackMessage}: ${detail}`),
    { url, cause: error },
  );
}
