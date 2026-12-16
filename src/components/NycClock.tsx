import { useEffect, useState } from "react";

const format = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});

const nycTime = () => format.format(new Date()).toLowerCase();

/**
 * Live New York time, ticking every second. It's its own component so only this
 * text re-renders each tick, not the hero (and the 3D cat) around it.
 */
export function NycClock() {
  const [time, setTime] = useState(nycTime);

  useEffect(() => {
    const id = setInterval(() => setTime(nycTime()), 1000);
    return () => clearInterval(id);
  }, []);

  return <time className="nyc-clock">{time}</time>;
}
