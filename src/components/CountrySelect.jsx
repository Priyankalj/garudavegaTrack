import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { countries, countryLabel, popularCountries } from "../data/countries";

export default function CountrySelect({ value, invalid, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);

  useEffect(() => {
    const close = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const matches = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return countries;
    return countries.filter((country) => countryLabel(country.name).toLowerCase().includes(term));
  }, [query]);

  const choose = (country) => {
    onChange(country);
    setOpen(false);
    setQuery("");
  };

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`flex h-14 w-full items-center rounded-2xl border bg-white px-4 pr-12 text-left text-base outline-none transition focus:border-saffron focus:ring-4 focus:ring-orange-500/15 ${
          invalid ? "border-red-500" : "border-line"
        }`}
      >
        <span className={value ? "text-ink" : "text-muted/70"}>
          {value ? countryLabel(value.name) : "Select destination country"}
        </span>
      </button>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />

      {open && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-line bg-white shadow-2xl">
          <div className="flex items-center gap-2 border-b border-line px-3">
            <Search className="h-4 w-4 text-muted" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search 200+ countries"
              className="h-12 w-full bg-transparent text-base outline-none"
            />
          </div>
          <ul className="max-h-64 overflow-y-auto py-1" role="listbox">
            {!query.trim() && (
              <li className="px-4 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Popular
              </li>
            )}
            {(query.trim() ? matches : popularCountries).map((country) => (
              <li key={`pick-${country.id}`}>
                <button
                  type="button"
                  onClick={() => choose(country)}
                  className="w-full px-4 py-2.5 text-left text-sm font-medium hover:bg-[#eef3fa]"
                >
                  {countryLabel(country.name)}
                </button>
              </li>
            ))}
            {!query.trim() && (
              <li className="px-4 pb-1 pt-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                All countries
              </li>
            )}
            {!query.trim() &&
              countries.map((country) => (
                <li key={`all-${country.id}`}>
                  <button
                    type="button"
                    onClick={() => choose(country)}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-[#eef3fa]"
                  >
                    {countryLabel(country.name)}
                  </button>
                </li>
              ))}
            {query.trim() && matches.length === 0 && (
              <li className="px-4 py-3 text-sm text-muted">No country matches that search.</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
