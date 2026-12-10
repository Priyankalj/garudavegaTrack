import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Package, Search } from "lucide-react";
import CountrySelect from "./CountrySelect";
import { countryLabel, pincodeCountries, popularCountries } from "../data/countries";
import { OFFER_KEY, TAB_KEY, whatsappLink } from "../data/site";

const initialForm = {
  country: popularCountries.find((country) => country.name === "UNITED STATES") || null,
  containsMedicine: "no",
  weight: "",
  packageType: "non-docs",
  pincode: "",
  cityId: "",
  city: "",
  name: "",
  mobile: "",
};

function limitWeight(value) {
  let next = value.replace(/[^\d.]/g, "");
  const dot = next.indexOf(".");
  if (dot !== -1) next = next.slice(0, dot + 1) + next.slice(dot + 1).replace(/\./g, "");
  const [whole, fraction = ""] = next.split(".");
  const head = whole.slice(0, 2);
  return next.includes(".") ? `${head}.${fraction.slice(0, 1)}` : head;
}

const fieldClass = (invalid) =>
  `w-full rounded-2xl border bg-white px-4 text-base text-ink outline-none transition placeholder:text-muted/70 focus:border-saffron focus:ring-4 focus:ring-orange-500/15 ${
    invalid ? "border-red-500" : "border-line"
  }`;

function inr(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

const packageLabels = {
  docs: "Documents",
  "non-docs": "Non-Documents",
  commercial: "Commercial",
};

export default function QuoteTrack({ mode = "public" }) {
  const staff = mode === "staff";
  const navigate = useNavigate();
  const [tab, setTab] = useState("quote");
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState("shipment");
  const [places, setPlaces] = useState({ key: "", locations: [] });
  const [tracking, setTracking] = useState("");
  const [trackingError, setTrackingError] = useState(false);
  const [claimOffer, setClaimOffer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const needsPincode = pincodeCountries.includes(form.country?.name);
  const placeKey = `${form.country?.name || ""}:${form.pincode.trim()}`;
  const locations = places.key === placeKey ? places.locations : [];
  const loadingPlaces = needsPincode && form.pincode.trim().length === 4 && places.key !== placeKey;

  useEffect(() => {
    const sync = () => {
      const savedTab = sessionStorage.getItem(TAB_KEY);
      if (savedTab === "quote" || savedTab === "track") {
        setTab(savedTab);
        sessionStorage.removeItem(TAB_KEY);
      }
      setClaimOffer(sessionStorage.getItem(OFFER_KEY) === "1");
    };
    sync();
    window.addEventListener("gv-offer", sync);
    window.addEventListener("gv-tab", sync);
    return () => {
      window.removeEventListener("gv-offer", sync);
      window.removeEventListener("gv-tab", sync);
    };
  }, []);

  useEffect(() => {
    if (!needsPincode || form.pincode.trim().length !== 4 || !form.country) return undefined;
    const key = `${form.country.name}:${form.pincode.trim()}`;
    const controller = new AbortController();
    fetch(
      `/api/locations?country=${encodeURIComponent(form.country.name)}&pincode=${encodeURIComponent(form.pincode.trim())}`,
      { signal: controller.signal },
    )
      .then((response) => response.json())
      .then((data) => {
        if (!controller.signal.aborted) setPlaces({ key, locations: data.locations || [] });
      })
      .catch((error) => {
        if (error.name !== "AbortError") setPlaces({ key, locations: [] });
      });
    return () => controller.abort();
  }, [needsPincode, form.country, form.pincode]);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: false }));
    setQuote(null);
    setQuoteError("");
  };

  const chooseCountry = (country) => {
    setForm((current) => ({
      ...current,
      country,
      pincode: "",
      cityId: "",
      city: "",
    }));
    setErrors((current) => ({ ...current, country: false, pincode: false }));
    setPlaces({ key: "", locations: [] });
    setQuote(null);
  };

  const shipmentErrors = () => {
    const weight = Number(form.weight);
    const medicine = form.containsMedicine === "yes";
    return {
      country: !form.country,
      containsMedicine: !form.containsMedicine,
      weight:
        !form.weight ||
        !Number.isFinite(weight) ||
        weight <= 0 ||
        weight > 70 ||
        (medicine && weight !== 0.5 && weight !== 1),
      packageType: !form.packageType,
      pincode: needsPincode && !/^\d{4}$/.test(form.pincode.trim()),
    };
  };

  const continueToDetails = (event) => {
    event.preventDefault();
    const nextErrors = shipmentErrors();
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    setStep("details");
  };

  const requestMessage = () =>
    [
      "Hello Garudavega Chikkabanavara, please share the rate for this parcel.",
      "",
      `Name: ${form.name.trim()}`,
      `Phone: ${form.mobile.trim()}`,
      "From: India",
      `To: ${countryLabel(form.country.name)}`,
      form.pincode.trim() ? `Pincode: ${form.pincode.trim()}` : "",
      form.city ? `City: ${form.city}` : "",
      `Medicine: ${form.containsMedicine === "yes" ? "Yes" : "No"}`,
      `Weight: ${form.weight} kg`,
      `Package: ${packageLabels[form.packageType]}`,
      claimOffer ? "Offer: Claiming ₹100 OFF + free pickup on my first international delivery." : "",
    ]
      .filter(Boolean)
      .join("\n");

  const sendOnWhatsapp = (event) => {
    event.preventDefault();
    const nextErrors = {
      ...shipmentErrors(),
      name: form.name.trim().length < 2,
      mobile: !/^\d{10,15}$/.test(form.mobile.replace(/\D/g, "")),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    const url = whatsappLink(requestMessage());
    setWhatsappUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const fetchRates = async (event) => {
    event.preventDefault();
    const nextErrors = shipmentErrors();
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    setQuoteError("");
    try {
      const response = await fetch("/api/rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          countryId: form.country.id,
          countryName: form.country.name,
          containsMedicine: form.containsMedicine,
          weight: Number(form.weight),
          packageType: form.packageType,
          pincode: form.pincode.trim(),
          lcnId: form.cityId,
          city: form.city,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setQuoteError(data.message || "Could not fetch rates.");
        return;
      }
      setQuote(data);
    } catch {
      setQuoteError("Could not fetch rates. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const submitTrack = (event) => {
    event.preventDefault();
    if (!tracking.trim()) {
      setTrackingError(true);
      return;
    }
    navigate(`/track/${encodeURIComponent(tracking.trim())}`);
  };

  return (
    <section id="quote" className="scroll-mt-24 px-5 py-8">
      <div className="mx-auto max-w-3xl text-center">
        {!staff && (
        <div className="mb-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setTab("quote")}
            className={`rounded-2xl px-5 py-3 font-semibold transition ${
              tab === "quote"
                ? "bg-saffron text-white shadow-lg"
                : "bg-white text-muted"
            }`}
          >
            Get Instant Quote
          </button>
          <button
            type="button"
            onClick={() => setTab("track")}
            className={`rounded-2xl px-5 py-3 font-semibold transition ${
              tab === "track"
                ? "bg-saffron text-white shadow-lg"
                : "bg-white text-muted"
            }`}
          >
            Track Shipment
          </button>
        </div>
        )}

        {staff || tab === "quote" ? (
          <div className="rounded-[2rem] bg-white p-6 text-left shadow-2xl shadow-orange-900/10 md:p-10">
            <div className="mb-6 flex justify-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-navy text-white">
                <Package className="h-7 w-7" />
              </span>
            </div>
            <h3 className="font-display text-center text-3xl font-extrabold">
              {staff ? "Branch rates" : "Parcel Inquiry Form"}
            </h3>
            {staff && (
              <p className="mt-3 text-center text-sm text-muted">Live Garudavega prices for this branch.</p>
            )}
            {claimOffer && !staff && (
              <p className="mt-4 rounded-2xl bg-[#fff4cc] px-4 py-3 text-center text-sm font-semibold text-[#8a5a00]">
                ₹100 OFF + free pickup will be confirmed by the branch on WhatsApp.
              </p>
            )}

            <form
              className="mt-8 space-y-4"
              onSubmit={staff ? fetchRates : step === "shipment" ? continueToDetails : sendOnWhatsapp}
              noValidate
            >
              <label className="block text-sm font-semibold" htmlFor="origin">
                Origin country
              </label>
              <select id="origin" disabled value="IN" className={`${fieldClass(false)} select-field h-14 bg-[#eef3fa]`}>
                <option value="IN">India</option>
              </select>

              <label className="block text-sm font-semibold">Destination country</label>
              <div className="flex flex-wrap gap-2">
                {popularCountries.slice(0, 8).map((country) => (
                  <button
                    key={country.id}
                    type="button"
                    onClick={() => chooseCountry(country)}
                    className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                      form.country?.id === country.id
                        ? "bg-navy text-white"
                        : "bg-[#e7eef8] text-navy"
                    }`}
                  >
                    {countryLabel(country.name)}
                  </button>
                ))}
              </div>
              <CountrySelect value={form.country} invalid={errors.country} onChange={chooseCountry} />

              {needsPincode && (
                <>
                  <label className="block text-sm font-semibold" htmlFor="pincode">
                    Destination pincode
                  </label>
                  <input
                    id="pincode"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="4 digit pincode"
                    value={form.pincode}
                    onChange={(event) => update("pincode", event.target.value.replace(/\D/g, "").slice(0, 4))}
                    className={`${fieldClass(errors.pincode)} h-14`}
                  />
                  {loadingPlaces && <p className="text-sm text-muted">Finding locations…</p>}
                  {locations.length > 0 && (
                    <>
                      <label className="block text-sm font-semibold" htmlFor="city">
                        Location
                      </label>
                      <select
                        id="city"
                        value={form.cityId}
                        onChange={(event) => {
                          const place = locations.find((item) => item.id === event.target.value);
                          update("cityId", event.target.value);
                          update("city", place?.name || "");
                        }}
                        className={`${fieldClass(false)} select-field h-14`}
                      >
                        <option value="">Select location</option>
                        {locations.map((place) => (
                          <option key={place.id} value={place.id}>
                            {place.name}
                            {place.state ? `, ${place.state}` : ""}
                          </option>
                        ))}
                      </select>
                    </>
                  )}
                </>
              )}

              <label className="block text-sm font-semibold" htmlFor="medicine">
                Does it contain medicine? *
              </label>
              <select
                id="medicine"
                value={form.containsMedicine}
                onChange={(event) => {
                  update("containsMedicine", event.target.value);
                  if (event.target.value === "yes" && form.weight !== "0.5" && form.weight !== "1") {
                    update("weight", "");
                  }
                }}
                className={`${fieldClass(errors.containsMedicine)} select-field h-14`}
              >
                <option value="">Does it contain medicine? *</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>

              <label className="block text-sm font-semibold" htmlFor="weight">
                Weight (kg)
              </label>
              {form.containsMedicine === "yes" ? (
                <select
                  id="weight"
                  value={form.weight}
                  onChange={(event) => update("weight", event.target.value)}
                  className={`${fieldClass(errors.weight)} select-field h-14`}
                >
                  <option value="">Select weight *</option>
                  <option value="0.5">0.5 kg</option>
                  <option value="1">1 kg</option>
                </select>
              ) : (
                <input
                  id="weight"
                  inputMode="decimal"
                  maxLength={4}
                  placeholder="e.g. 2"
                  value={form.weight}
                  onChange={(event) => update("weight", limitWeight(event.target.value))}
                  className={`${fieldClass(errors.weight)} h-14`}
                />
              )}
              <Link to="/volumetric" className="-mt-2 block text-sm font-semibold text-navy">
                Calculate volumetric weight
              </Link>

              <label className="block text-sm font-semibold" htmlFor="packageType">
                Package type *
              </label>
              <select
                id="packageType"
                value={form.packageType}
                onChange={(event) => update("packageType", event.target.value)}
                className={`${fieldClass(errors.packageType)} select-field h-14`}
              >
                <option value="">Select package type *</option>
                <option value="docs">Documents</option>
                <option value="non-docs">Non-Documents</option>
                <option value="commercial">Commercial</option>
              </select>

              {!staff && step === "details" && (
                <div className="space-y-4 rounded-3xl bg-[#eef3fa] p-4">
                  <p className="text-sm font-semibold text-[#8a4b2a]">
                    Share your name and mobile. Show rates opens WhatsApp with this shipment so the branch can send the price.
                  </p>
                  <label className="block text-sm font-semibold" htmlFor="name">
                    Full name
                  </label>
                  <input
                    id="name"
                    type="text"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(event) => update("name", event.target.value)}
                    className={`${fieldClass(errors.name)} h-14`}
                  />
                  <label className="block text-sm font-semibold" htmlFor="mobile">
                    Mobile
                  </label>
                  <input
                    id="mobile"
                    type="tel"
                    inputMode="numeric"
                    placeholder="10 digit mobile"
                    value={form.mobile}
                    onChange={(event) => update("mobile", event.target.value.replace(/\D/g, "").slice(0, 15))}
                    className={`${fieldClass(errors.mobile)} h-14`}
                  />
                </div>
              )}

              {Object.entries(errors).some(([, invalid]) => invalid) && (
                <p className="text-sm font-medium text-red-600">
                  {errors.weight
                    ? "Enter a weight up to 70 kg. Medicine quotes are 0.5 kg or 1 kg."
                    : "Please fill every field so we can quote you."}
                </p>
              )}
              {quoteError && <p className="text-sm font-medium text-red-600">{quoteError}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-saffron py-4 text-lg font-semibold text-white shadow-lg transition hover:bg-[#d94e1b] disabled:opacity-70"
              >
                {submitting ? "Fetching rates..." : staff || step === "details" ? "Show rates" : "Continue"}
              </button>
              {whatsappUrl && (
                <p className="text-center text-sm text-muted">
                  WhatsApp should open with your shipment details. Send that message and the branch will share the rate.{" "}
                  <a href={whatsappUrl} target="_blank" rel="noreferrer" className="font-semibold text-navy">
                    Open WhatsApp
                  </a>
                </p>
              )}
            </form>

            {staff && quote?.rates?.length > 0 && (
              <div className="mt-8">
                <h4 className="font-display text-2xl font-extrabold">
                  Rates to {countryLabel(quote.country)} · {quote.weight} kg
                </h4>
                <p className="mt-1 text-sm text-muted">
                  Published Garudavega charges in INR. GST is included in the total.
                </p>
                <div className="mt-4 space-y-3">
                  {quote.rates.map((rate, index) => (
                    <article key={`${rate.service}-${index}`} className="rounded-2xl border border-line p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">
                            {rate.service}
                            {index === 0 && (
                              <span className="ml-2 rounded-full bg-[#e7f8ef] px-2 py-0.5 text-xs font-bold text-[#047857]">
                                Lowest
                              </span>
                            )}
                          </p>
                          <p className="text-sm text-muted">{rate.tat}</p>
                        </div>
                        <p className="font-display text-2xl font-extrabold text-saffron">{inr(rate.total)}</p>
                      </div>
                      <p className="mt-2 text-sm text-muted">
                        Shipping {inr(rate.shipping)} · GST {inr(rate.gst)} · {inr(rate.perKg)}/kg
                      </p>
                    </article>
                  ))}
                </div>
                <ul className="mt-4 space-y-1.5 text-sm leading-relaxed text-muted">
                  <li>GST is applicable at 18% as per norms of Govt of India.</li>
                  <li>Max weight for medicine shipments is limited up to 1 Kg and/or 3 months' supply.</li>
                  <li>Weights rounded up to nearest .5 kg (&lt;20 kg) or 1 kg (&gt;20 kg).</li>
                  <li>Final charges depend on actual weights at time of tendering the shipment.</li>
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-[2rem] bg-white p-6 text-left shadow-2xl shadow-orange-900/10 md:p-10">
            <div className="mb-6 flex justify-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-navy text-white">
                <Search className="h-7 w-7" />
              </span>
            </div>
            <h3 className="font-display text-center text-3xl font-extrabold">Track Your Shipment</h3>
            <form className="mt-8 space-y-4" onSubmit={submitTrack}>
              <label className="block text-sm font-semibold" htmlFor="tracking">
                Tracking / AWB Number
              </label>
              <input
                id="tracking"
                type="text"
                placeholder="Enter Tracking Number"
                value={tracking}
                onChange={(event) => {
                  setTracking(event.target.value);
                  setTrackingError(false);
                }}
                className={`${fieldClass(trackingError)} h-14`}
              />
              <button
                type="submit"
                className="w-full rounded-2xl bg-saffron py-4 text-lg font-semibold text-white shadow-lg"
              >
                Track Shipment
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
