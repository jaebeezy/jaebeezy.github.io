import { useEffect, useState } from "react";
import { ScrollSmoother } from "../lib/gsap";
import { Magnetic } from "./Magnetic";

const nycTime = () =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  })
    .format(new Date())
    .toLowerCase();

export function Footer() {
  const [time, setTime] = useState(nycTime);

  useEffect(() => {
    const id = setInterval(() => setTime(nycTime()), 1000);
    return () => clearInterval(id);
  }, []);

  const toTop = () => {
    const smoother = ScrollSmoother.get();
    if (smoother) smoother.scrollTo(0, true);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="footer mono">
      <span>+999 재영 © {new Date().getFullYear()}</span>
      <span>nyc {time}</span>
      <span className="footer__built">built with react, typescript & gsap</span>
      <Magnetic>
        <button className="pill pill--small" onClick={toTop} data-cursor="top">
          ↑
        </button>
      </Magnetic>
    </footer>
  );
}
