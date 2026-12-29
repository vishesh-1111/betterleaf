import Link from "next/link";
import { UploadButton } from "../upload";
import { Leaf } from "./icons";

export function Header() {
  return (
    <header className="top">
      <div className="wrap nav">
        <Link href="/" className="logo" aria-label="Betterleaf home">
          <span className="wm">
            Betterlea
            <Leaf />
          </span>
        </Link>
        <ul>
          <li><a href="/#watch">Demo</a></li>
          <li><a href="/#why">Why</a></li>
          <li><a href="/#who">Who it&apos;s for</a></li>
          <li><Link href="/blog">Blog</Link></li>
        </ul>
        <UploadButton small>Upload my resume</UploadButton>
      </div>
    </header>
  );
}
