/**
 * Safe date & relative-time formatters for CoffeeVerse real-time activity tracking.
 * Handles ISO timestamps, legacy localized strings (e.g. "29 Jul 2026, 18:30 WIB"),
 * and special labels like "Baru saja" without ever producing "Invalid Date".
 */

export function parseFlexibleTimestamp(value?: string | null): number | null {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  const direct = Date.parse(trimmed);
  if (!Number.isNaN(direct)) return direct;

  if (/^\d{10,13}$/.test(trimmed)) {
    const num = Number(trimmed);
    return trimmed.length === 10 ? num * 1000 : num;
  }

  return null;
}

export function formatRelativeActivityTime(
  value?: string | null,
  nowMs: number = Date.now()
): string {
  if (!value || typeof value !== "string" || !value.trim()) {
    return "Baru saja";
  }
  const trimmed = value.trim();
  if (/^baru saja$/i.test(trimmed)) {
    return "Baru saja";
  }

  const parsedMs = parseFlexibleTimestamp(trimmed);
  if (parsedMs === null) {
    // Legacy localized string (e.g. "29 Jul 2026, 18:30 WIB") — return safely as-is
    return trimmed;
  }

  const diffSec = Math.max(0, Math.floor((nowMs - parsedMs) / 1000));
  if (diffSec < 10) return "Baru saja";
  if (diffSec < 60) return `${diffSec} detik lalu`;

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} hari lalu`;

  return new Date(parsedMs).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatSafeDateTime(value?: string | null): string {
  if (!value || typeof value !== "string" || !value.trim()) {
    return "Baru saja";
  }
  const trimmed = value.trim();
  if (/^baru saja$/i.test(trimmed)) return "Baru saja";

  const parsedMs = parseFlexibleTimestamp(trimmed);
  if (parsedMs === null) {
    return trimmed;
  }

  return new Date(parsedMs).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatSafeTimeOnly(value?: string | null): string {
  if (!value || typeof value !== "string" || !value.trim()) {
    return "-";
  }
  const trimmed = value.trim();
  if (/^baru saja$/i.test(trimmed)) return "Baru saja";

  const parsedMs = parseFlexibleTimestamp(trimmed);
  if (parsedMs === null) {
    return trimmed;
  }

  return new Date(parsedMs).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function isPresenceLive(
  lastActiveAt?: string | null,
  isOnline?: boolean,
  nowMs: number = Date.now(),
  staleWindowMs: number = 180_000
): boolean {
  if (!isOnline) return false;
  if (!lastActiveAt) return true;
  const parsedMs = parseFlexibleTimestamp(lastActiveAt);
  if (parsedMs === null) return isOnline;
  return nowMs - parsedMs <= staleWindowMs;
}
