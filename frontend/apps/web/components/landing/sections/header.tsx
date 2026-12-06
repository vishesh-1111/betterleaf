import { UploadButton } from "../upload";
import { Leaf } from "./icons";

export function Header() {
  return (
    <header className="top">
      <div className="wrap nav">
        <a href="#top" className="logo" aria-label="Betterleaf home">
          <span className="wm">
            Betterlea
            <Leaf />
          </span>
        </a>
        <ul>
          <li><a href="#problems">Why Betterleaf</a></li>
          <li><a href="#how">How it works</a></li>
          <li><a href="#pricing">Pricing</a></li>
          <li><a href="#faq">FAQ</a></li>
        </ul>
        <UploadButton small>Upload your resume</UploadButton>
      </div>
    </header>
  );
}
