export type LogLevel = "info" | "warn" | "error";

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  event: string;
  [key: string]: unknown;
}

function writeLog(level: LogLevel, event: string, meta?: Record<string, unknown>) {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...(meta ?? {}),
  };

  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (event: string, meta?: Record<string, unknown>) => writeLog("info", event, meta),
  warn: (event: string, meta?: Record<string, unknown>) => writeLog("warn", event, meta),
  error: (event: string, meta?: Record<string, unknown>) => writeLog("error", event, meta),
};

export async function withTiming<T>(
  event: string,
  meta: Record<string, unknown>,
  fn: () => Promise<T>,
): Promise<T> {
  const start = Date.now();
  try {
    const result = await fn();
    logger.info(event, { ...meta, durationMs: Date.now() - start, ok: true });
    return result;
  } catch (err) {
    logger.error(event, {
      ...meta,
      durationMs: Date.now() - start,
      ok: false,
      error: err instanceof Error ? err.message : "unknown_error",
    });
    throw err;
  }
}
