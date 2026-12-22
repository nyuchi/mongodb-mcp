// Generated/maintained by hand. Run `npm run cf-typegen` to refresh from
// wrangler.jsonc once secrets/bindings are configured.

interface Env {
  // Durable Object binding for the MongoMcp agent (one instance per MCP session).
  MCP_OBJECT: DurableObjectNamespace;

  // KV used by workers-oauth-provider for codes/tokens and by our handler for OAuth state.
  OAUTH_KV: KVNamespace;

  // --- WorkOS OAuth (Authorization Code + PKCE) ---
  // Public client id for the WorkOS "connect" OAuth app; safe to commit.
  WORKOS_CLIENT_ID: string;
  // WorkOS AuthKit domain; used as the OAuth issuer and JWKS base. A required
  // Worker secret set per environment — never committed, no default in code.
  WORKOS_AUTHKIT_DOMAIN: string;
  // Org to pin the OAuth flow to, so the access token carries RBAC permissions.
  WORKOS_ORGANIZATION_ID?: string;
  // Random high-entropy string used to sign the approved-clients cookie.
  // Set with `wrangler secret put COOKIE_ENCRYPTION_KEY`.
  COOKIE_ENCRYPTION_KEY: string;
  // Optional comma-separated WorkOS org ids allowed to use this MCP.
  WORKOS_ALLOWED_ORG_IDS?: string;
  // Optional WorkOS permission string required to use any tool (e.g. "mongodb:access").
  WORKOS_REQUIRED_PERMISSION?: string;

  // --- MongoDB ---
  // Shared connection string: a Secrets Store binding, read with `get()`
  // (src/mongo-uri.ts).
  MUKOKO_MONGODB_RW_URI?: SecretsStoreSecret;
  // Fallback for the binding above; `wrangler dev` reads it from .dev.vars.
  // Set with `wrangler secret put MONGODB_URI`.
  MONGODB_URI?: string;
}
