// Which connection string this Worker uses.
//
// `MUKOKO_MONGODB_RW_URI` is the account's shared secret, bound from Cloudflare
// Secrets Store (wrangler.jsonc), so one value is changed in one place for every
// Worker that uses it. The Worker's own `MONGODB_URI` secret stays as the
// fallback: it is what `wrangler dev` reads from .dev.vars, and it keeps the
// Worker connected if the store can't be read. Neither value is ever logged.

export interface MongoUriEnv {
  /** Secrets Store binding: the value is read with `get()`, not directly. */
  MUKOKO_MONGODB_RW_URI?: { get(): Promise<string> };
  /** The Worker's own secret, used when the binding is absent or unreadable. */
  MONGODB_URI?: string;
}

export function hasMongoUri(env: MongoUriEnv): boolean {
  return Boolean(env.MUKOKO_MONGODB_RW_URI || env.MONGODB_URI);
}

export async function mongoUri(env: MongoUriEnv): Promise<string> {
  const own = env.MONGODB_URI?.trim();
  if (env.MUKOKO_MONGODB_RW_URI) {
    // The error is not logged or attached: it is not needed to act on this, and
    // nothing about a secret should depend on what a runtime puts in a message.
    const shared = await env.MUKOKO_MONGODB_RW_URI.get().catch(() => "");
    if (shared?.trim()) return shared.trim();
    console.warn(
      `[mongo] MUKOKO_MONGODB_RW_URI could not be read; ${own ? "using MONGODB_URI" : "no fallback is set"}`,
    );
  }
  if (own) return own;
  throw new Error("No MongoDB connection string is configured on the worker");
}
