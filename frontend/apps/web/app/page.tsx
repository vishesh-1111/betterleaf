import { UploadProvider } from "@/components/landing/upload";
import { Faq } from "@/components/landing/sections/faq";
import { FinalCta } from "@/components/landing/sections/final-cta";
import { Footer } from "@/components/landing/sections/footer";
import { Header } from "@/components/landing/sections/header";
import { Hero } from "@/components/landing/sections/hero";
import { HowItWorks } from "@/components/landing/sections/how-it-works";
import { Pricing } from "@/components/landing/sections/pricing";
import { Problems } from "@/components/landing/sections/problems";
import "@/styles/landing.css";


export default function Home() {
  return (
    <div className="landing">
      <UploadProvider>
        <Header />
        <main id="top">
          <Hero />
          <Problems />
          <HowItWorks />
          <Pricing />
          <Faq />
          <FinalCta />
        </main>
        <Footer />
      </UploadProvider>
    </div>
  );
}
