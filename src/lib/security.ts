import { NextResponse } from "next/server";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const WINDOW_MS = 60_000;
const MAX_BODY_BYTES = 64 * 1024;

function clientKey(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip");
  return forwardedFor || realIp || "unknown";
}

function appOrigin() {
  const value = process.env.NEXT_PUBLIC_APP_URL;
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

export function rejectOversizedBody(request: Request, maxBytes = MAX_BODY_BYTES) {
  const value = request.headers.get("content-length");
  const size = value ? Number(value) : 0;
  if (Number.isFinite(size) && size > maxBytes) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }
  return null;
}

export function requireSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = appOrigin();
  if (!origin || !allowed || origin === allowed) return null;
  return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
}

export function rateLimit(request: Request, key: string, limit = 30) {
  const now = Date.now();
  const bucketKey = `${key}:${clientKey(request)}`;
  const bucket = buckets.get(bucketKey);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(bucketKey, { count: 1, resetAt: now + WINDOW_MS });
    return null;
  }
  bucket.count += 1;
  if (bucket.count > limit) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment and try again." }, { status: 429 });
  }
  return null;
}

export function secureMutation(request: Request, key: string, limit = 30) {
  return rejectOversizedBody(request) ?? requireSameOrigin(request) ?? rateLimit(request, key, limit);
}
