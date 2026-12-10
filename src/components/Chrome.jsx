import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FileText, Gift, Menu, MessageCircle, Phone, Star, X } from "lucide-react";
import { OFFER_KEY, TAB_KEY, pricingText, site, whatsappLink } from "../data/site";

const links = [
  { href: "/#why", label: "Why us" },
  { href: "/#quote", label: "Quote", tab: "quote" },
  { href: "/volumetric", label: "Volume" },
  { href: "/#quote", label: "Track", tab: "track" },
  { href: "/#reviews", label: "Reviews" },
  { href: "/#location", label: "Location" },
  { href: "/#contact", label: "Contact" },
];

function rememberTab(tab) {
  if (!tab) return;
  sessionStorage.setItem(TAB_KEY, tab);
  window.dispatchEvent(new Event("gv-tab"));
}

export function OfferBanner() {
  const navigate = useNavigate();
  const location = useLocation();

  const claim = () => {
    sessionStorage.setItem(OFFER_KEY, "1");
    sessionStorage.setItem(TAB_KEY, "quote");
    if (location.pathname !== "/") {
      navigate("/#quote");
      return;
    }
    window.dispatchEvent(new Event("gv-offer"));
    document.getElementById("quote")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-saffron text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row sm:gap-6">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-saffron shadow-sm">
            <Gift className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold leading-snug sm:text-xl">
              ₹100 OFF + Free Pickup
            </h2>
            <p className="text-sm sm:text-base">
              Book your first international delivery and unlock your bonus today!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={claim}
          className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-navy shadow-md transition hover:scale-105 active:scale-95 sm:text-base"
        >
          Claim Your Offer
        </button>
      </div>
    </div>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const close = (tab) => {
    rememberTab(tab);
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/70 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <img src="/garudavega-logo.png" alt="Garudavega" className="h-10 w-auto sm:h-12" />
          <span className="hidden border-l border-line pl-3 sm:block">
            <span className="block text-xs font-bold uppercase tracking-[0.14em] text-navy">
              Authorised partner
            </span>
            <span className="text-sm font-semibold text-saffron">Chikkabanavara</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          {links.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={() => rememberTab(link.tab)}
              className="text-sm font-semibold text-ink/80 transition hover:text-saffron"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          <a
            href={site.reviewUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd27a] bg-[#fff6d8] px-3.5 py-2 text-sm font-semibold text-[#9a6700]"
          >
            <Star className="h-4 w-4 fill-[#f5b400] text-[#f5b400]" />
            Google review
          </a>
          <a
            href={`tel:${site.phoneTel}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-2 text-sm font-semibold text-white"
          >
            <Phone className="h-4 w-4" />
            Call
          </a>
        </div>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-2xl border border-line bg-white lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col">
            {links.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => close(link.tab)}
                className="border-b border-line py-3 font-semibold"
              >
                {link.label}
              </Link>
            ))}
            <Link to="/rates" className="border-b border-line py-3 font-semibold" onClick={() => setOpen(false)}>
              Rates
            </Link>
            <a
              href={site.reviewUrl}
              target="_blank"
              rel="noreferrer"
              className="py-3 font-semibold text-[#9a6700]"
              onClick={() => setOpen(false)}
            >
              Leave a Google review
            </a>
            {location.pathname !== "/" && (
              <Link to="/" className="py-3 font-semibold" onClick={() => setOpen(false)}>
                Home
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function FloatingActions() {
  const navigate = useNavigate();
  const location = useLocation();

  const quote = () => {
    sessionStorage.setItem(TAB_KEY, "quote");
    if (location.pathname !== "/") {
      navigate("/#quote");
      return;
    }
    document.getElementById("quote")?.scrollIntoView({ behavior: "smooth" });
  };

  const actions = [
    {
      label: "Get a Quote",
      icon: FileText,
      className: "bg-navy",
      onClick: quote,
    },
    {
      label: "Call Now",
      icon: Phone,
      className: "bg-saffron",
      href: `tel:${site.phoneTel}`,
    },
    {
      label: "WhatsApp",
      icon: MessageCircle,
      className: "bg-gradient-to-r from-[#25D366] to-[#128C7E]",
      href: whatsappLink(pricingText),
      external: true,
    },
  ];

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/50 bg-night/95 p-2 backdrop-blur md:inset-x-auto md:bottom-6 md:right-6 md:border-0 md:bg-transparent md:p-0">
      <div className="mx-auto flex max-w-lg gap-2 md:max-w-none md:flex-row">
        {actions.map((action) => {
          const Icon = action.icon;
          const className = `inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-3 text-sm font-semibold text-white shadow-lg md:flex-none md:px-5 ${action.className}`;
          if (action.onClick) {
            return (
              <button key={action.label} type="button" onClick={action.onClick} className={className}>
                <Icon className="h-4 w-4" />
                {action.label}
              </button>
            );
          }
          return (
            <a
              key={action.label}
              href={action.href}
              target={action.external ? "_blank" : undefined}
              rel={action.external ? "noreferrer" : undefined}
              className={className}
            >
              <Icon className="h-4 w-4" />
              {action.label}
            </a>
          );
        })}
      </div>
    </div>
  );
}

const year = new Date().getFullYear();

export function Footer() {

  return (
    <footer className="bg-night pb-24 text-white md:pb-10">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-3">
        <div>
          <img src="/garudavega-logo.png" alt="Garudavega" className="h-12 w-auto rounded-xl bg-white px-3 py-2" />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/70">
            International parcels from Chikkabanavara, handled with care from pickup to delivery.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#ffb703]">Visit</p>
          <a href={site.mapsUrl} target="_blank" rel="noreferrer" className="mt-3 block text-sm leading-relaxed text-white/85">
            {site.addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </a>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#ffb703]">Talk to us</p>
          <a href={`tel:${site.phoneTel}`} className="mt-3 block text-sm text-white/85">
            {site.phoneDisplay}
          </a>
          <a href={`mailto:${site.email}`} className="mt-1 block text-sm text-white/85">
            {site.email}
          </a>
          <a
            href={site.reviewUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink"
          >
            <Star className="h-4 w-4 fill-[#f5b400] text-[#f5b400]" />
            Review us on Google
          </a>
        </div>
      </div>
        <p className="border-t border-white/10 px-5 py-4 text-center text-xs text-white/55">
        Copyright © {year} Garudavega – Chikkabanavara Branch. All rights reserved.
      </p>
    </footer>
  );
}
