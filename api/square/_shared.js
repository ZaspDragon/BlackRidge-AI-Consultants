import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const SQUARE_API_VERSION = "2026-01-22";

export function getEnv(name, fallback = "") {
  return process.env[name] || fallback;
}

export function requireEnv(name) {
  const value = getEnv(name);
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getAppUrl() {
  return getEnv("APP_URL", "http://localhost:5174");
}

export function getSquareBaseUrl() {
  return getEnv("SQUARE_ENVIRONMENT", "sandbox") === "production"
    ? "https://connect.squareup.com"
    : "https://connect.squareupsandbox.com";
}

export function createSupabaseAdmin() {
  const url = requireEnv("VITE_SUPABASE_URL");
  const key = getEnv("SUPABASE_SERVICE_ROLE_KEY") || requireEnv("VITE_SUPABASE_ANON_KEY");
  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function createSupabaseUserClient(accessToken) {
  const url = requireEnv("VITE_SUPABASE_URL");
  const key = requireEnv("VITE_SUPABASE_ANON_KEY");
  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

export function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(payload));
}

export async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function readJsonBody(req) {
  const rawBody = await readRawBody(req);
  return rawBody ? JSON.parse(rawBody) : {};
}

export async function squareRequest(path, body, method = "POST") {
  const response = await fetch(`${getSquareBaseUrl()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${requireEnv("SQUARE_ACCESS_TOKEN")}`,
      "Content-Type": "application/json",
      "Square-Version": SQUARE_API_VERSION,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  const json = text ? JSON.parse(text) : {};

  if (!response.ok) {
    const detail = json.errors?.[0]?.detail || json.message || "Square request failed.";
    throw new Error(detail);
  }

  return json;
}

export async function squareGet(path) {
  return squareRequest(path, undefined, "GET");
}

export function verifySquareSignature(rawBody, signatureHeader) {
  const secret = getEnv("SQUARE_WEBHOOK_SIGNATURE_KEY");
  if (!secret) return true;
  if (!signatureHeader) return false;

  const digest = crypto.createHmac("sha256", secret).update(`${getAppUrl()}/api/square/webhook${rawBody}`).digest("base64");
  const expected = Buffer.from(digest);
  const actual = Buffer.from(signatureHeader);

  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function toLocalSubscriptionStatus(squareStatus) {
  const value = String(squareStatus || "").toUpperCase();
  if (value === "ACTIVE") return "active";
  if (value === "PAUSED") return "past_due";
  if (value === "CANCELED") return "canceled";
  if (value === "DEACTIVATED") return "canceled";
  if (value === "PENDING") return "pending_checkout";
  return value ? value.toLowerCase() : "pending_checkout";
}

export async function findBusinessContextBySubscription(subscriptionId, supabase) {
  const { data: localSubscription, error: subscriptionError } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("id", subscriptionId)
    .maybeSingle();

  if (subscriptionError) throw subscriptionError;
  if (!localSubscription) {
    throw new Error("No local subscription found for the selected plan.");
  }

  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .select("*")
    .eq("id", localSubscription.business_id)
    .maybeSingle();

  if (businessError) throw businessError;
  if (!business) {
    throw new Error("No business record found for the selected subscription.");
  }

  const { data: plan, error: planError } = await supabase
    .from("plans")
    .select("*")
    .eq("id", localSubscription.plan_id)
    .maybeSingle();

  if (planError) throw planError;
  if (!plan) {
    throw new Error("No plan record found for the selected subscription.");
  }

  const { data: userRow, error: userError } = await supabase
    .from("users")
    .select("*")
    .eq("business_id", business.id)
    .limit(1)
    .maybeSingle();

  if (userError) throw userError;

  return { localSubscription, business, plan, userRow };
}
