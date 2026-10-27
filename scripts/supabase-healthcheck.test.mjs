import assert from "node:assert/strict";
import test from "node:test";
import { checkSupabase, healthCheckConfig } from "./supabase-healthcheck.mjs";

const key = "sb_publishable_fixture_not_a_real_key";
const config = healthCheckConfig({
  SUPABASE_URL: "https://fixture.supabase.co",
  SUPABASE_ANON_KEY: key,
});
const options = { config, log() {}, sleep: async () => {} };

test("reads only one published package ID, without changing records", async () => {
  await checkSupabase({
    ...options,
    fetchImpl: async (url, request) => {
      assert.equal(url.pathname, "/rest/v1/packages");
      assert.equal(url.searchParams.get("select"), "id");
      assert.equal(url.searchParams.get("limit"), "1");
      assert.equal(url.searchParams.get("published"), "eq.true");
      assert.equal(request.method, "GET");
      assert.equal(request.headers.apikey, key);
      assert.equal(request.headers.Authorization, undefined);
      assert.equal(request.redirect, "error");
      assert.ok(request.signal instanceof AbortSignal);
      return Response.json([{ id: "fixture-package" }]);
    },
  });
});

test("an empty published catalogue is healthy", async () => {
  const result = await checkSupabase({
    ...options,
    fetchImpl: async () => Response.json([]),
  });
  assert.equal(result.status, 200);
  assert.equal(result.attempts, 1);
});

test("retries rate limits, network failures and server errors", async () => {
  for (const problem of [
    429,
    503,
    new TypeError("network failure"),
    new DOMException("timeout", "TimeoutError"),
  ]) {
    let calls = 0;
    const result = await checkSupabase({
      ...options,
      fetchImpl: async () => {
        calls += 1;
        if (calls === 1) {
          if (problem instanceof Error) throw problem;
          return new Response(null, { status: problem });
        }
        return Response.json([]);
      },
    });
    assert.equal(result.attempts, 2);
  }
});

test("permanent authentication, policy and missing table errors fail immediately", async () => {
  for (const status of [401, 403, 404]) {
    let calls = 0;
    await assert.rejects(
      checkSupabase({
        ...options,
        fetchImpl: async () => {
          calls += 1;
          return new Response(null, { status });
        },
      }),
      new RegExp(`HTTP ${status}`),
    );
    assert.equal(calls, 1);
  }
});

test("fails after three transient failures, with increasing retry delays", async () => {
  const delays = [];
  let calls = 0;
  await assert.rejects(
    checkSupabase({
      ...options,
      sleep: async (ms) => delays.push(ms),
      fetchImpl: async () => {
        calls += 1;
        return new Response(null, { status: 503 });
      },
    }),
    /failed after 3 attempt/,
  );
  assert.equal(calls, 3);
  assert.deepEqual(delays, [5000, 10000]);
});

test("does not mistake HTML or unrelated JSON for a working database", async () => {
  for (const response of [
    new Response("<html>Unavailable</html>"),
    Response.json({ message: "not a database result" }),
  ]) {
    await assert.rejects(
      checkSupabase({ ...options, fetchImpl: async () => response }),
      /unexpected response/,
    );
  }
});

test("does not log credentials or returned package IDs", async () => {
  const logs = [];
  await checkSupabase({
    ...options,
    log: (line) => logs.push(line),
    fetchImpl: async () => Response.json([{ id: "private-fixture-id" }]),
  });
  assert.ok(!logs.join("\n").includes(key));
  assert.ok(!logs.join("\n").includes("private-fixture-id"));
});

test("validates configuration and accepts the existing Vite variable names", () => {
  assert.throws(() => healthCheckConfig({}), /Set SUPABASE_URL/);
  assert.throws(
    () =>
      healthCheckConfig({
        SUPABASE_URL: "http://fixture.invalid",
        SUPABASE_ANON_KEY: key,
      }),
    /HTTPS/,
  );
  const result = healthCheckConfig({
    VITE_SUPABASE_URL: "https://fixture.supabase.co",
    VITE_SUPABASE_ANON_KEY: key,
  });
  assert.equal(result.key, key);
});

test("legacy anon JWTs use Bearer authentication", async () => {
  const legacyKey = "eyJ.fixture.not-a-real-token";
  await checkSupabase({
    ...options,
    config: { ...config, key: legacyKey },
    fetchImpl: async (_url, request) => {
      assert.equal(request.headers.Authorization, `Bearer ${legacyKey}`);
      return Response.json([]);
    },
  });
});
