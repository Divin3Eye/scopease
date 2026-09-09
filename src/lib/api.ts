import { NextResponse } from "next/server";
import { ValidationError, databaseMessage } from "@/lib/validation";

export function apiError(error: unknown, fallback = "Something went wrong.") {
  if (error instanceof ValidationError) return NextResponse.json({ error: error.message }, { status: 400 });
  const message = error instanceof Error ? error.message : fallback;
  return NextResponse.json({ error: databaseMessage(message || fallback) }, { status: 400 });
}

export function rpcError(error: { message: string } | null) {
  if (!error) return null;
  return NextResponse.json({ error: databaseMessage(error.message) }, { status: 400 });
}
