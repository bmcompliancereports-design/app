import { useLayoutEffect } from "react";
import { HashRouter, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Loader from "./components/Loader";
import { ScrollTrigger } from "./lib/motion";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import OrderPage from "./pages/Order";
import OurStory from "./pages/OurStory";
import ProductPage from "./pages/Product";
import Shop from "./pages/Shop";
import { Inquiry, Track } from "./pages/Support";

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => {
    if (!hash) window.scrollTo(0, 0);
    const t = setTimeout(() => {
      ScrollTrigger.refresh();
      const el = hash ? document.getElementById(hash.slice(1)) : null;
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 88);
    }, hash ? 450 : 150);
    return () => clearTimeout(t);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <Loader />
      <ScrollManager />
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:bg-cream focus:p-3">Skip to content</a>
      <Header />
      <div id="main" tabIndex={-1} className="min-h-screen outline-none">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/our-story" element={<OurStory />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/order" element={<OrderPage />} />
          <Route path="/track" element={<Track />} />
          <Route path="/inquiry" element={<Inquiry />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
      <Footer />
    </HashRouter>
  );
}
