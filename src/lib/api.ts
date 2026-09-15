import { NextResponse } from "next/server";
import { ValidationError, databaseMessage } from "@/lib/validation";

export const unauthorized = (message = "Login required") => NextResponse.json({ error: message }, { status: 401 });
export const forbidden = (message: string) => NextResponse.json({ error: message }, { status: 403 });
export const notFound = (message = "Not found.") => NextResponse.json({ error: message }, { status: 404 });
export const badRequest = (message: string) => NextResponse.json({ error: message }, { status: 400 });

export function apiError(error: unknown, fallback = "Something went wrong.") {
  if (error instanceof ValidationError) return NextResponse.json({ error: error.message }, { status: 400 });
  const message = error instanceof Error ? error.message : fallback;
  return NextResponse.json({ error: databaseMessage(message || fallback) }, { status: 400 });
}

export function rpcError(error: { message: string } | null) {
  if (!error) return null;
  return NextResponse.json({ error: databaseMessage(error.message) }, { status: 400 });
}
