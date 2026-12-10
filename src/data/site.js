export const site = {
  phoneDisplay: "+91 70755 08536",
  phoneTel: "+917075508536",
  whatsapp: "917075508536",
  email: "garudavegachikkabanavara@gmail.com",
  addressLines: [
    "41, Acharya College Road",
    "Opp. Saibaba Temple",
    "Chikkabanavara, Bengaluru – 560107",
  ],
  mapsUrl: "https://maps.app.goo.gl/k3W7NtrQuKFjHGBu6",
  mapsEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d6179.964689212908!2d77.49443471249224!3d13.07794010694597!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae231d2021a0bf%3A0xd0b10e0530963580!2sGarudavega%20International%20Courier%20%E2%80%93%20Chikkabanavara!5e1!3m2!1sen!2sin!4v1752427900576!5m2!1sen!2sin",
  reviewUrl: "https://g.page/r/CYA1ljAFDrHQEBE/review",
  officialTrackUrl: "https://www.garudavega.com/track",
};

export const features = [
  {
    icon: "rocket",
    tint: "bg-[#ffe8dc] text-[#e24b12]",
    text: "Superfast delivery to 200+ countries",
  },
  {
    icon: "savings",
    tint: "bg-[#e5f8ef] text-[#059669]",
    text: "Save up to 50% compared to other courier services",
  },
  {
    icon: "package",
    tint: "bg-[#fff1e0] text-[#ea580c]",
    text: "Home pickup in Chikkabanavara & nearby",
  },
  {
    icon: "globe",
    tint: "bg-[#e7f0ff] text-[#2563eb]",
    text: "Safe packing & international tracking",
  },
  {
    icon: "shield",
    tint: "bg-[#e7eef8] text-[#123a7a]",
    text: "24x7 availability, friendly service",
  },
  {
    icon: "star",
    tint: "bg-[#fff6d8] text-[#d97706]",
    text: "Top-rated Garudavega branch",
  },
];

export const reviews = [
  {
    name: "Harshita KV",
    text: "Fast and reliable service! Got my package to the US in just 3 days.",
  },
  {
    name: "Virupaksha Gouda",
    text: "Affordable rates and super friendly staff. Highly recommended!",
  },
  {
    name: "Tharun Naidu",
    text: "I recently used GarudaVega International Courier to send a package overseas, and I’m really impressed with their service. The process was smooth from start to finish. Staff were polite, professional, and guided me clearly about documentation and pricing. My parcel reached the destination on time and in perfect condition. Overall, very reliable and efficient. I’d definitely recommend Garuda Vega to anyone looking for a trusted international courier service.",
  },
  {
    name: "Suresh Lingala",
    text: "Had to send to Ireland. Other brand couriers had a lot of restrictions to send to Ireland but they had no restrictions. Accepted all my things and clearly explained me to track from their own website. Thank you so much.",
  },
  {
    name: "Dev L",
    text: "Came from Tumkuru. It was easy to travel by train from Tumkuru to Chikkabanavara railway station and it's just 1 km from there. We bought clothes to send to UK. We sent through priority mode. It was faster and cheaper due to Diwali offer. Thank you for the best packing sir. Reached on time too.",
  },
  {
    name: "Swathi K",
    text: "We have been using Garuda Vega Chikkabanavara services regularly and found them very professional, polite and prompt. We sincerely appreciate their meticulous packaging efforts, despite their busy schedule almost all the days.",
  },
  {
    name: "Deepak Mayur",
    text: "They even picked up my parcel from home in Chikkabanavara. Smooth experience.",
  },
];

export const routes = [
  "USA",
  "UK",
  "Canada",
  "Australia",
  "Europe",
  "Dubai",
  "Singapore",
  "Germany",
  "France",
];

export const OFFER_KEY = "gv-offer";
export const TAB_KEY = "gv-tab";

export function whatsappLink(text) {
  const base = `https://wa.me/${site.whatsapp}`;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}

export const pricingText =
  "Hello Garudavega Chikkabanavara, I would like to send an international parcel. Please share the rates";
