import { ScrollSmoother } from "../lib/gsap";
import { Magnetic } from "./Magnetic";

export function Footer() {
  const toTop = () => {
    const smoother = ScrollSmoother.get();
    if (smoother) smoother.scrollTo(0, true);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="footer mono">
      <span>+999 재영 © {new Date().getFullYear()}</span>
      <span className="footer__built">built with react, typescript & gsap</span>
      <Magnetic>
        <button className="pill pill--small" onClick={toTop} data-cursor="top">
          ↑
        </button>
      </Magnetic>
    </footer>
  );
}
