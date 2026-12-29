export enum FoodApiErrorKind {
  Network = 'network',
  Timeout = 'timeout',
  Http = 'http',
}

/** A failed request to a food database. `kind` says why, so the UI can word it. */
export class FoodApiError extends Error {
  constructor(
    public kind: FoodApiErrorKind,
    message: string,
    /** The HTTP status, when the server answered. */
    public status?: number,
  ) {
    super(message);
    this.name = 'FoodApiError';
  }
}

const TIMEOUT_MS = 10_000;

/** A caller's own abort passes through untouched; any other failure becomes a FoodApiError. */
export async function getJson(
  url: string,
  signal?: AbortSignal,
  headers: Record<string, string> = {},
  /** A JSON POST instead of a GET. */
  post?: unknown,
  /** How long to wait before giving up; search uses less than a barcode lookup. */
  timeoutMs = TIMEOUT_MS,
): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener('abort', onAbort);
  try {
    const res = await fetch(url, {
      ...(post !== undefined
        ? { method: 'POST', body: JSON.stringify(post) }
        : {}),
      headers: {
        Accept: 'application/json',
        ...(post !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      signal: ctrl.signal,
    });
    if (!res.ok)
      throw new FoodApiError(
        FoodApiErrorKind.Http,
        `Food database returned ${res.status}`,
        res.status,
      );
    return await res.json();
  } catch (e) {
    if (e instanceof FoodApiError) throw e;
    if (signal?.aborted) throw e;
    throw new FoodApiError(
      ctrl.signal.aborted ? FoodApiErrorKind.Timeout : FoodApiErrorKind.Network,
      'Could not reach the food database',
    );
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}
