"use client";
import { useSyncExternalStore } from "react";

const time = (s: number) =>
  new Date(s * 1000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** Shows the hour in the visitor's own time zone, so it only renders in the browser. */
export function HourLabel({ hour }: { hour: number }) {
  const text = useSyncExternalStore(
    () => () => {},
    () => `${time(hour)}–${time(hour + 3600)}`,
    () => "the last hour",
  );
  return <>{text}</>;
}
