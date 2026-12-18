import { Footer } from "@/components/landing/sections/footer";
import { Header } from "@/components/landing/sections/header";
import { UploadProvider } from "@/components/landing/upload";
import "@/styles/landing.css";
import "@/styles/blog.css";

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="landing blog">
      <UploadProvider>
        <Header />
        <main>{children}</main>
      </UploadProvider>
      <Footer />
    </div>
  );
}
