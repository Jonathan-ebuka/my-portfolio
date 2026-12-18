import { name } from "@/components/data";

export default function Footer() {
  return (
    <footer className="footer">
      <span>
        © {new Date().getFullYear()} {name}
      </span>
      <a href="#top">Back to top</a>
    </footer>
  );
}
