import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { reviews, site } from "../data/site";

export default function Reviews() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const review = reviews[index];

  const go = (step) => {
    setDirection(step);
    setIndex((current) => (current + step + reviews.length) % reviews.length);
  };

  useEffect(() => {
    if (reduce || paused) return undefined;
    const timer = window.setInterval(() => {
      setDirection(1);
      setIndex((current) => (current + 1) % reviews.length);
    }, 5600);
    return () => window.clearInterval(timer);
  }, [paused, reduce]);

  return (
    <section id="reviews" className="scroll-mt-24 px-5 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">
            What Our Customers Say
          </h2>
          <p className="mt-3 text-lg text-muted">
            4.9 on Google · 37 reviews from Chikkabanavara
          </p>
        </div>

        <div
          className="mx-auto mt-10 max-w-3xl"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div className="relative">
          <button
            type="button"
            onClick={() => go(-1)}
            className="absolute top-1/2 left-3 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white text-ink shadow-md md:-left-5"
            aria-label="Previous review"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            className="absolute top-1/2 right-3 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white text-ink shadow-md md:-right-5"
            aria-label="Next review"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="overflow-hidden rounded-[1.7rem] border border-line bg-white shadow-[0_18px_40px_-30px_rgba(16,40,79,0.45)]">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.figure
                key={review.name}
                custom={direction}
                initial={reduce ? false : { x: direction > 0 ? 72 : -72, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={reduce ? undefined : { x: direction > 0 ? -72 : 72, opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="min-h-64 px-16 py-8 md:min-h-72 md:px-16 md:py-10"
              >
                <div className="flex gap-1 text-[#f5b400]" aria-label="5 star review">
                  {Array.from({ length: 5 }).map((_, star) => (
                    <Star key={star} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 text-lg leading-relaxed text-[#3c3144]">
                  “{review.text}”
                </blockquote>
                <figcaption className="mt-6 font-display text-lg font-bold">{review.name}</figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
          </div>

          <div className="mt-5 flex items-center justify-center">
            <div className="flex items-center gap-2" role="tablist" aria-label="Choose a review">
              {reviews.map((item, itemIndex) => (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={itemIndex === index}
                  aria-label={`Review by ${item.name}`}
                  onClick={() => {
                    setDirection(itemIndex > index ? 1 : -1);
                    setIndex(itemIndex);
                  }}
                  className={`h-2.5 rounded-full transition-all ${
                    itemIndex === index ? "w-7 bg-saffron" : "w-2.5 bg-line"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-[2rem] bg-saffron p-6 text-white shadow-xl md:flex md:items-center md:justify-between md:p-8">
          <div>
            <p className="font-display text-3xl font-extrabold">Loved the service?</p>
            <p className="mt-2 max-w-xl text-white/80">
              A Google review helps neighbours in Chikkabanavara find a courier they can trust.
            </p>
          </div>
          <a
            href={site.reviewUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-base font-bold text-ink shadow-lg md:mt-0"
          >
            <Star className="h-5 w-5 fill-[#f5b400] text-[#f5b400]" />
            Leave a Google review
          </a>
        </div>
      </div>
    </section>
  );
}
