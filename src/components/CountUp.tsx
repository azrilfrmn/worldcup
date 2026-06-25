"use client";

import { useEffect, useMemo, useState } from "react";

type CountUpProps = {
  value: number | string;
  duration?: number;
  className?: string;
  decimals?: number;
  suffix?: string;
};

function parseValue(value: number | string) {
  if (typeof value === "number") return { target: value, trailing: "" };
  const match = String(value).match(/^(-?\d+(?:\.\d+)?)(.*)$/);
  if (!match) return { target: 0, trailing: String(value) };
  return { target: Number(match[1]), trailing: match[2] || "" };
}

export default function CountUp({
  value,
  duration = 900,
  className = "",
  decimals,
  suffix = "",
}: CountUpProps) {
  const { target, trailing } = useMemo(() => parseValue(value), [value]);
  const resolvedDecimals = decimals ?? (String(value).includes(".") ? 1 : 0);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setDisplay(target);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      setDisplay(target * easeOutCubic(progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    setDisplay(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  const formatted = display.toLocaleString("en-US", {
    minimumFractionDigits: resolvedDecimals,
    maximumFractionDigits: resolvedDecimals,
  });

  return <span className={className}>{formatted}{trailing}{suffix}</span>;
}
