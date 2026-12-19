import { name } from "@/components/data";
import Stickers from "@/components/Stickers";

export default function Footer() {
  return (
    <>
      <footer className="footer">
        <p className="footer__note">
          © {new Date().getFullYear()} {name} <span aria-hidden="true">|</span> All rights reserved
        </p>
        {/* sized to run the full width of the page */}
        <p className="footer__big" aria-hidden="true">
          Let&rsquo;s work together
        </p>
      </footer>
      <Stickers />
    </>
  );
}
