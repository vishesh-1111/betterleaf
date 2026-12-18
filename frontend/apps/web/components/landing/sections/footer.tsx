export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer>
      <div className="wrap">
        <span>© {year} Betterleaf. Built by an engineer who got tired of the copy-paste loop.</span>
        <nav>
          <a href="/blog">Blog</a>
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="mailto:hello@betterleaf.app">Contact</a>
        </nav>
      </div>
    </footer>
  );
}
