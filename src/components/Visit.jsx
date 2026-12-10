import { Mail, MapPin, Phone } from "lucide-react";
import { pricingText, site, whatsappLink } from "../data/site";

export default function Visit() {
  return (
    <>
      <section id="location" className="scroll-mt-24 px-5 py-8">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">
              Visit Our Location
            </h2>
            <p className="mt-3 text-lg text-muted">
              We&apos;re conveniently located in Chikkabanavara, Bengaluru
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-[2rem] border border-line bg-white shadow-xl">
            <div className="flex flex-col gap-2 bg-saffron px-6 py-5 text-white sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="font-display text-2xl font-extrabold">Find Us on Map</h3>
                <p className="text-sm text-white/85">Click the map or the address to open Google Maps</p>
              </div>
              <a
                href={site.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-ink"
              >
                <MapPin className="h-4 w-4 text-saffron" />
                Open in Maps
              </a>
            </div>
            <iframe
              title="Garudavega Chikkabanavara on Google Maps"
              src={site.mapsEmbed}
              className="h-[360px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 px-5 py-12">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-saffron px-6 py-10 text-white shadow-2xl md:px-10">
          <h2 className="font-display text-4xl font-extrabold md:text-5xl">Ready to Ship?</h2>
          <p className="mt-2 text-lg text-white/85">Contact us now for immediate assistance</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={`tel:${site.phoneTel}`}
              className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3.5 font-bold text-ink"
            >
              Schedule a Pickup
            </a>
            <a
              href={whatsappLink(pricingText)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-full bg-[#143d2c] px-6 py-3.5 font-bold text-white"
            >
              Ask for Pricing
            </a>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-white/12 p-5 backdrop-blur">
              <h3 className="font-display text-xl font-bold">Quick Contact</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a href={`tel:${site.phoneTel}`} className="inline-flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    {site.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    {site.email}
                  </a>
                </li>
              </ul>
            </div>
            <div className="rounded-3xl bg-white/12 p-5 backdrop-blur">
              <h3 className="font-display text-xl font-bold">Address</h3>
              <a href={site.mapsUrl} target="_blank" rel="noreferrer" className="mt-3 block text-sm leading-relaxed">
                {site.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
