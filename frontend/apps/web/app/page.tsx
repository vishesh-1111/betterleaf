import { UploadProvider } from "@/components/landing/upload";
import { Audience } from "@/components/landing/sections/audience";
import { Benefits } from "@/components/landing/sections/benefits";
import { Demo } from "@/components/landing/sections/demo";
import { FinalCta } from "@/components/landing/sections/final-cta";
import { Footer } from "@/components/landing/sections/footer";
import { Header } from "@/components/landing/sections/header";
import { Hero } from "@/components/landing/sections/hero";
import { Watch } from "@/components/landing/sections/watch";
import { Why } from "@/components/landing/sections/why";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "@/styles/landing.css";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: SITE_NAME,
      url: SITE_URL,
    },
    {
      "@type": "SoftwareApplication",
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ],
};

export default function Home() {
  return (
    <div className="landing">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <UploadProvider>
        <Header />
        <main id="top">
          <Hero />
          <Watch />
          <Demo />
          <Why />
          <Audience />
          <Benefits />
          <FinalCta />
        </main>
        <Footer />
      </UploadProvider>
    </div>
  );
}
