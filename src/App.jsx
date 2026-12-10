import { BrowserRouter, Route, Routes } from "react-router-dom";
import { FloatingActions, Footer, Navbar, OfferBanner } from "./components/Chrome";
import Home from "./pages/Home";
import TrackPage from "./pages/TrackPage";
import Rates from "./pages/Rates";
import Volumetric from "./pages/Volumetric";

function Shell({ children }) {
  return (
    <>
      <OfferBanner />
      <Navbar />
      {children}
      <Footer />
      <FloatingActions />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/track/:trackingId" element={<TrackPage />} />
          <Route path="/volumetric" element={<Volumetric />} />
          <Route path="/rates" element={<Rates />} />
        </Routes>
      </Shell>
    </BrowserRouter>
  );
}
