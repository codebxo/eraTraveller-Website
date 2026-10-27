import { appendFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export function healthCheckConfig(env = process.env) {
  const configuredUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
  const key = env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY;
  if (!configuredUrl || !key) {
    throw new Error(
      "Set SUPABASE_URL and SUPABASE_ANON_KEY in the workflow secrets.",
    );
  }
  let base;
  try {
    base = new URL(configuredUrl);
  } catch {
    throw new Error("SUPABASE_URL must be a valid HTTPS project URL.");
  }
  if (
    base.protocol !== "https:" ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  ) {
    throw new Error(
      "SUPABASE_URL must be an HTTPS project URL without credentials or query parameters.",
    );
  }
  const url = new URL("/rest/v1/packages", base);
  url.search = new URLSearchParams({
    select: "id",
    published: "eq.true",
    limit: "1",
  }).toString();
  return { url, key };
}

class RequestFailure extends Error {
  constructor(message, retryable) {
    super(message);
    this.retryable = retryable;
  }
}

export async function checkSupabase({
  config = healthCheckConfig(),
  fetchImpl = globalThis.fetch,
  attempts = 3,
  timeoutMs = 15000,
  retryDelayMs = 5000,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  log = console.log,
} = {}) {
  const headers = { apikey: config.key, Accept: "application/json" };
  // New publishable keys are sent as apikey only; legacy anon JWTs also use Bearer auth.
  if (config.key.startsWith("eyJ"))
    headers.Authorization = `Bearer ${config.key}`;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    log(`Checking Supabase database (attempt ${attempt}/${attempts}).`);
    try {
      const response = await fetchImpl(config.url, {
        method: "GET",
        headers,
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) {
        await response.body?.cancel().catch(() => {});
        throw new RequestFailure(
          `Database request returned HTTP ${response.status}.`,
          response.status === 408 ||
            response.status === 429 ||
            response.status >= 500,
        );
      }
      const rows = await response.json().catch(() => null);
      if (
        !Array.isArray(rows) ||
        rows.length > 1 ||
        rows.some((row) => typeof row?.id !== "string")
      ) {
        throw new RequestFailure(
          "Database returned an unexpected response; expected a package ID array.",
          false,
        );
      }
      const result = {
        checkedAt: new Date().toISOString(),
        status: response.status,
        attempts: attempt,
      };
      log(
        `Database read succeeded (HTTP ${result.status}) at ${result.checkedAt}.`,
      );
      return result;
    } catch (error) {
      const failure =
        error instanceof RequestFailure
          ? error
          : new RequestFailure(
              error?.name === "TimeoutError" || error?.name === "AbortError"
                ? "Database request timed out."
                : "Database request failed to connect.",
              true,
            );
      log(failure.message);
      if (!failure.retryable || attempt === attempts) {
        throw new Error(
          `Supabase health check failed after ${attempt} attempt(s): ${failure.message}`,
        );
      }
      await sleep(retryDelayMs * attempt);
    }
  }
}

async function main() {
  let summary;
  try {
    const result = await checkSupabase();
    summary = `## Supabase database health check\n\n- Result: healthy\n- Checked at: ${result.checkedAt}\n- HTTP status: ${result.status}\n- Attempts: ${result.attempts}\n\nRead at most one published package ID. No records were changed.\n`;
  } catch (error) {
    console.error(error.message);
    summary = `## Supabase database health check\n\n- Result: failed\n- Checked at: ${new Date().toISOString()}\n\n${error.message}\n`;
    process.exitCode = 1;
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, summary);
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  await main();
}
