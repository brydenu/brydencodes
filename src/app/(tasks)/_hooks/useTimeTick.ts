"use client";

import { useEffect, useState } from "react";

/** Updates every 60s so relative time strings (e.g. "5m ago") can re-render. */
export function useTimeTick(intervalMs: number = 60_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
