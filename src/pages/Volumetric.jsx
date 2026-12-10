import { useState } from "react";
import { Link } from "react-router-dom";
import { Box, RotateCcw } from "lucide-react";

const empty = { length: "", width: "", height: "" };

function limitDimension(value) {
  let next = value.replace(/[^\d.]/g, "");
  const dot = next.indexOf(".");
  if (dot !== -1) {
    next = next.slice(0, dot + 1) + next.slice(dot + 1).replace(/\./g, "");
  }
  const [whole, fraction = ""] = next.split(".");
  const head = whole.slice(0, 3);
  return next.includes(".") ? `${head}.${fraction.slice(0, 2)}` : head;
}

function dimensionalWeight(length, width, height, unit) {
  const divisor = unit === "IP" ? 139 : 5000;
  const step = unit === "IP" ? 1 : 0.5;
  const raw = (length * width * height) / divisor;
  const weight = step * Math.ceil(raw / step);
  return { weight, divisor };
}

export default function Volumetric() {
  const [unit, setUnit] = useState("CK");
  const [dims, setDims] = useState(empty);
  const [errors, setErrors] = useState(empty);
  const [result, setResult] = useState(null);

  const dimUnit = unit === "IP" ? "in" : "cm";
  const weightUnit = unit === "IP" ? "lbs" : "kg";
  const unitName = unit === "IP" ? "Inches" : "CM";

  const setField = (key, value) => {
    const next = limitDimension(value);
    setDims((current) => ({ ...current, [key]: next }));
    setErrors((current) => ({
      ...current,
      [key]: next && Number(next) <= 0 ? `Please enter valid ${labelFor(key)}` : "",
    }));
  };

  const changeUnit = (value) => {
    setUnit(value);
    setDims(empty);
    setErrors(empty);
    setResult(null);
  };

  const calculate = (event) => {
    event.preventDefault();
    const nextErrors = {};
    for (const key of ["length", "width", "height"]) {
      const value = Number(dims[key]);
      nextErrors[key] = !dims[key] || Number.isNaN(value) || value <= 0 ? `Please enter valid ${labelFor(key)}` : "";
    }
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      setResult(null);
      return;
    }
    const length = Number(dims.length);
    const width = Number(dims.width);
    const height = Number(dims.height);
    const { weight, divisor } = dimensionalWeight(length, width, height, unit);
    setResult({
      weight,
      formula: `${length} × ${width} × ${height} ${dimUnit} ÷ ${divisor} = ${weight.toFixed(2)} ${weightUnit}`,
    });
  };

  const clear = () => {
    setDims(empty);
    setErrors(empty);
    setResult(null);
  };

  return (
    <main className="px-5 py-10">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-saffron">Volume calculator</p>
        <h1 className="font-display mt-2 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Volumetric calculator
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted">
          The dimensional weight (L × W × H / 5000) is used for the rate when it is greater than the
          actual weight of the package.
        </p>

        <form
          onSubmit={calculate}
          className="mt-8 grid gap-6 rounded-[2rem] bg-white p-6 shadow-xl shadow-navy/10 md:grid-cols-[1.2fr_0.8fr] md:p-8"
          noValidate
        >
          <div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold sm:col-span-2">
                Select units
                <select
                  value={unit}
                  onChange={(event) => changeUnit(event.target.value)}
                  className="select-field mt-2 h-14 w-full rounded-2xl border border-line bg-white px-4 text-base outline-none focus:border-saffron"
                >
                  <option value="CK">CM / KG</option>
                  <option value="IP">Inches / Pounds</option>
                </select>
              </label>
              {["length", "width", "height"].map((key) => (
                <label key={key} className="block text-sm font-semibold capitalize">
                  {key}
                  <input
                    inputMode="decimal"
                    value={dims[key]}
                    placeholder={`Enter ${key} in ${unitName}`}
                    onChange={(event) => setField(key, event.target.value)}
                    className={`mt-2 h-14 w-full rounded-2xl border bg-white px-4 text-base outline-none focus:border-saffron ${
                      errors[key] ? "border-red-500" : "border-line"
                    }`}
                  />
                  {errors[key] && <span className="mt-1 block text-xs font-medium normal-case text-red-600">{errors[key]}</span>}
                </label>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="submit" className="rounded-2xl bg-saffron px-6 py-3 font-semibold text-white">
                Calculate
              </button>
              <button
                type="button"
                onClick={clear}
                className="inline-flex items-center gap-2 rounded-2xl border border-line px-6 py-3 font-semibold text-navy"
              >
                <RotateCcw className="h-4 w-4" />
                Clear
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-3xl border border-line bg-[#eef3fa] px-6 py-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-navy">
              <Box className="h-7 w-7" />
            </span>
            <p className="mt-4 text-xs font-bold tracking-[0.16em] text-muted">DIMENSIONAL WEIGHT</p>
            {result ? (
              <>
                <p className="font-display mt-2 text-4xl font-extrabold text-saffron">
                  {result.weight.toFixed(2)} {weightUnit}
                </p>
                <p className="mt-3 text-sm text-ink">{result.formula}</p>
              </>
            ) : (
              <>
                <p className="mt-2 font-display text-2xl font-extrabold">Enter dimensions</p>
                <p className="mt-1 text-sm text-muted">Fill length, width and height to calculate weight</p>
              </>
            )}
          </div>
        </form>

        <p className="mt-4 text-sm text-muted">
          When dimensional weight exceeds actual weight, the shipment is charged on the IATA volumetric standard.{" "}
          <Link to="/#quote" className="font-semibold text-navy">
            Get a quote
          </Link>
        </p>

        <h2 className="font-display mt-12 text-2xl font-extrabold">Volumetric weight calculation</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <figure className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
            <figcaption className="bg-navy px-5 py-3 text-sm font-semibold text-white">
              Volumetric weight calculation — inches
            </figcaption>
            <img src="/volumetric-cm.jpg" alt="Dimensional weight in pounds: length × width × height in inches, divided by 166" className="w-full" />
          </figure>
          <figure className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
            <figcaption className="bg-navy px-5 py-3 text-sm font-semibold text-white">
              Volumetric weight calculation — inches and centimetres
            </figcaption>
            <img
              src="/volumetric-domestic.png"
              alt="Dimensional weight: inches divided by 139, or centimetres divided by 5000"
              className="w-full"
            />
          </figure>
        </div>
      </div>
    </main>
  );
}

function labelFor(key) {
  return key.charAt(0).toUpperCase() + key.slice(1);
}
