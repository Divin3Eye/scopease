const PLACEHOLDER_VALUES = new Set(["", "paste-your-value-here", "paste-a-value-here"]);

function env(name: string) {
  return process.env[name]?.trim() ?? "";
}

export function appOrigin() {
  const value = env("NEXT_PUBLIC_APP_URL");
  if (PLACEHOLDER_VALUES.has(value) || value.includes("paste-")) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

export function requireAppOrigin() {
  const origin = appOrigin();
  if (!origin) throw new Error("NEXT_PUBLIC_APP_URL must be an absolute URL.");
  return origin;
}

export function publicAppUrl(path = "") {
  return new URL(path, `${requireAppOrigin()}/`).toString();
}
