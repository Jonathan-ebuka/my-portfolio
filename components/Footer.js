import { name } from "@/components/data";
import Stickers from "@/components/Stickers";

export default function Footer() {
  return (
    <>
      <footer className="footer">
        <p className="footer__note">
          © {new Date().getFullYear()} {name} <span aria-hidden="true">|</span> All rights reserved
        </p>
      </footer>
      {/* the last thing on the page: one huge line, with the stickers raining
          down and piling up on top of it */}
      <Stickers>
        <p className="footer__big">Let&rsquo;s work together</p>
      </Stickers>
    </>
  );
}
