import HeroSection from "@/Componenets/(root)/Home/Hero";
import WelcomeMessage from "@/Componenets/(root)/Home/WelcomeMessage";
import FacilitiesSection from "@/Componenets/(root)/Home/Facilities";
import ObjectivesSection from "@/Componenets/(root)/Home/Objectives";

export default function Home() {
  return (
    <>
      <HeroSection />
      <WelcomeMessage />
      <FacilitiesSection />
      <ObjectivesSection />
    </>
  );
}
