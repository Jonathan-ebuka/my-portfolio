import Stickers from "@/components/Stickers";

// One huge line at the very bottom, with the stickers raining down from the
// top of the contact section and piling up on top of it.
export default function Footer() {
  return (
    <footer className="footer">
      <Stickers>
        <p className="footer__big">Let&rsquo;s work together</p>
      </Stickers>
    </footer>
  );
}
