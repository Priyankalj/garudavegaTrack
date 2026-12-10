import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Hero from "../components/Hero";
import QuoteTrack from "../components/QuoteTrack";
import Reviews from "../components/Reviews";
import Visit from "../components/Visit";
import WhyChoose from "../components/WhyChoose";

export default function Home() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    });
  }, [location.hash]);

  return (
    <main>
      <Hero />
      <WhyChoose />
      <QuoteTrack />
      <Reviews />
      <Visit />
    </main>
  );
}
