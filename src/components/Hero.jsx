import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { routes } from "../data/site";

export default function Hero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-8 pt-12 md:grid-cols-[1.15fr_0.85fr] md:pt-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-navy shadow-sm">
            <Sparkles className="h-4 w-4 text-saffron" />
            Authorised sales partner · Chikkabanavara
          </p>
          <h1 className="font-display mt-5 text-5xl font-extrabold leading-[0.95] tracking-tight text-ink sm:text-6xl md:text-7xl">
            Your trusted courier partner in <span className="text-saffron">Bengaluru</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#3d4d66]">
            Experience lightning-fast international deliveries with Garudavega — trusted by
            thousands in Chikkabanavara and across Bengaluru. We ensure your parcels reach
            safely, quickly, and affordably.
          </p>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
            Whether it’s personal packages or business shipments, we handle every delivery with
            care and responsibility.
          </p>
          <p className="mt-7 rounded-full bg-saffron px-5 py-4 text-center text-base font-semibold text-white shadow-xl shadow-orange-500/25 sm:text-lg">
            “You send it with love. We deliver it with responsibility.”
          </p>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="float-y relative"
        >
          <div className="absolute -left-6 top-10 h-28 w-28 rounded-full bg-saffron/25 blur-2xl" />
          <div className="absolute -right-4 bottom-8 h-24 w-24 rounded-full bg-navy/20 blur-2xl" />
          <img
            src="/chikkabanavara-partner.jpg"
            alt="Garudavega authorised sales partner, Chikkabanavara, Karnataka"
            className="relative mx-auto w-full max-w-md rounded-full bg-white shadow-2xl shadow-navy/20"
          />
        </motion.div>
      </div>

      <div className="mt-4 overflow-hidden border-y border-line bg-white/70 py-4">
        <div className="marquee flex w-max items-center gap-3 px-3">
          {[...routes, ...routes].map((place, index) => (
            <span
              key={`${place}-${index}`}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink"
            >
              {place}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
