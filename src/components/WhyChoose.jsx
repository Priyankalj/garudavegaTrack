import { motion, useReducedMotion } from "framer-motion";
import { Globe, IndianRupee, Package, Rocket, ShieldCheck, Star } from "lucide-react";
import { features } from "../data/site";

const icons = {
  rocket: Rocket,
  savings: IndianRupee,
  package: Package,
  globe: Globe,
  shield: ShieldCheck,
  star: Star,
};

export default function WhyChoose() {
  const reduce = useReducedMotion();

  return (
    <section id="why" className="scroll-mt-24 px-5 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-center text-4xl font-extrabold tracking-tight md:text-5xl">
          <Star className="mr-2 inline h-8 w-8 fill-[#f5b400] text-[#f5b400]" />
          Why Choose <span className="text-saffron">Garudavega?</span>
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {features.map((feature, index) => {
            const Icon = icons[feature.icon];
            return (
              <motion.article
                key={feature.text}
                initial={reduce ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ delay: index * 0.04 }}
                className="flex items-center gap-4 rounded-3xl border border-white bg-white/90 p-5 shadow-[0_16px_40px_-28px_rgba(90,30,20,0.7)]"
              >
                <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${feature.tint}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <p className="text-lg font-semibold leading-snug text-[#2d2233]">{feature.text}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
