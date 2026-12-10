import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Search } from "lucide-react";

export default function TrackPage() {
  const { trackingId = "" } = useParams();
  const navigate = useNavigate();
  const id = decodeURIComponent(trackingId);
  const [trackedId, setTrackedId] = useState(id);
  const [result, setResult] = useState(null);
  const [draft, setDraft] = useState(id);

  if (trackedId !== id) {
    setTrackedId(id);
    setResult(null);
    setDraft(id);
  }

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/track?id=${encodeURIComponent(id)}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => setResult(data))
      .catch((error) => {
        if (error.name === "AbortError") return;
        setResult({
          found: false,
          error: "Failed to fetch tracking data. Please check the tracking ID or try again later.",
        });
      });
    return () => controller.abort();
  }, [id]);

  const search = (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    navigate(`/track/${encodeURIComponent(draft.trim())}`);
  };

  const days = [];
  for (const event of result?.events || []) {
    const last = days.at(-1);
    if (last?.date === event.date) last.events.push(event);
    else days.push({ date: event.date, events: [event] });
  }

  return (
    <main className="px-5 py-10">
      <div className="mx-auto max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted">
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <form onSubmit={search} className="mt-6">
          <label className="text-sm font-semibold" htmlFor="awb">
            Tracking / AWB Number
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="awb"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Enter Tracking Number"
              className="w-full rounded-2xl border border-line bg-white px-4 py-3.5 outline-none focus:border-saffron"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-saffron px-5 font-semibold text-white"
            >
              <Search className="h-4 w-4" />
              Track Shipment
            </button>
          </div>
        </form>

        {result === null && (
          <div className="mt-10 flex items-center justify-center gap-3 rounded-3xl bg-white p-10 text-muted shadow-lg">
            <Loader2 className="h-5 w-5 animate-spin" />
            Looking up {id}...
          </div>
        )}

        {result && !result.found && (
          <div className="mt-8 rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">
            <h1 className="text-lg font-semibold">Not found</h1>
            <p className="mt-1 text-sm">{result.error}</p>
          </div>
        )}

        {result?.found && (
          <article className="mt-8 overflow-hidden rounded-[2rem] bg-white shadow-2xl">
            <div className="bg-saffron px-6 py-6 text-white">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/80">
                Your shipment: {result.awb}
              </p>
              <h1 className="font-display mt-1 text-3xl font-extrabold">{result.status}</h1>
              <p className="mt-2 text-sm text-white/90">
                {[result.updatedAt, result.serviceArea && `Service area: ${result.serviceArea}`]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>

            <div className="grid gap-4 px-6 py-6 sm:grid-cols-2">
              <Info label="Date of booking" value={result.bookedOn || "—"} />
              <Info label="Chargeable weight" value={result.weight || "—"} />
              <Info label="Pieces" value={result.pieces || "—"} />
              <Info label="Courier" value={result.courier || "—"} />
            </div>

            <div className="grid gap-4 border-t border-line px-6 py-6 sm:grid-cols-2">
              <Party title="Sender" party={result.sender} />
              <Party title="Receiver" party={result.receiver} />
            </div>

            <div className="border-t border-line px-6 py-6">
              <h2 className="font-display text-2xl font-extrabold">All shipment updates</h2>
              {days.length ? (
                <ol className="mt-5 space-y-6">
                  {days.map((day) => (
                    <li key={day.date || day.events[0].status}>
                      <p className="font-display text-lg font-bold">{day.date || "Update"}</p>
                      <ul className="mt-3 space-y-3">
                        {day.events.map((event, index) => (
                          <li key={`${event.status}-${event.time}-${index}`} className="flex gap-3">
                            <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full bg-saffron" />
                            <div>
                              {event.location && (
                                <p className="text-sm font-semibold text-navy">{event.location}</p>
                              )}
                              <p className="font-semibold">{event.status}</p>
                              {event.time && <p className="text-sm text-muted">{event.time}</p>}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 text-sm text-muted">Status received. Checkpoints will appear as the parcel moves.</p>
              )}
            </div>
          </article>
        )}
      </div>
    </main>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-2xl bg-[#eef3fa] px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}

function Party({ title, party }) {
  return (
    <div className="rounded-2xl bg-[#eef3fa] px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{title}</p>
      <p className="mt-1 font-semibold">{party?.name || "—"}</p>
      {party?.lines?.map((line) => (
        <p key={line} className="text-sm text-muted">
          {line}
        </p>
      ))}
    </div>
  );
}
