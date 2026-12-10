const PAGE = "https://www.garudavega.com/track/";

const ERROR =
  "Sorry, your tracking attempt was not successful. Please check your tracking number and try again.";

function decode(value) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&mdash;|&ndash;/gi, "—")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function text(value) {
  return decode(String(value || "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function notFound() {
  return { found: false, error: ERROR };
}

function labeled(html, label) {
  const match = html.match(new RegExp(`<strong>\\s*${label}:?\\s*</strong>([\\s\\S]*?)</p>`, "i"));
  return text(match?.[1] || "");
}

function party(html) {
  const name = text(html.match(/<strong>([\s\S]*?)<\/strong>/)?.[1] || "");
  const lines = [...html.matchAll(/<p class="mb-1">([\s\S]*?)<\/p>/g)]
    .map((match) => text(match[1]))
    .filter((line) => line && line !== name && !line.endsWith("DETAILS:"));
  return { name, lines };
}

function eventsFrom(html) {
  const timeline = html.slice(html.indexOf('class="timeline"'), html.indexOf("pieces-card"));
  const events = [];

  for (const part of timeline.split('<div class="time-block').slice(1)) {
    const date = text(part.match(/<h5>([\s\S]*?)<\/h5>/)?.[1] || "");
    for (const item of part.matchAll(/<li class="info-block">([\s\S]*?)<\/li>/g)) {
      const chunk = item[1];
      const status = text(chunk.match(/<p>([\s\S]*?)<\/p>/)?.[1] || "");
      if (!status) continue;
      events.push({
        date,
        status,
        time: text(chunk.match(/<small>([\s\S]*?)<\/small>/)?.[1] || ""),
        location: text(chunk.match(/<h6[^>]*>([\s\S]*?)<\/h6>/)?.[1] || ""),
      });
    }
  }

  const located = new Set(
    events.filter((event) => event.location).map((event) => `${event.date}|${event.status}|${event.time}`),
  );
  const seen = new Set();
  return events.filter((event) => {
    const pair = `${event.date}|${event.status}|${event.time}`;
    if (!event.location && located.has(pair)) return false;
    const key = `${pair}|${event.location}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function parseTracking(html, id) {
  if (/is-notfound|tracking attempt was not successful/i.test(html)) return notFound();

  const top = html.slice(html.indexOf('class="track-top'), html.indexOf('class="track-content"'));
  const status = text(top.match(/<h4>([\s\S]*?)<\/h4>/)?.[1] || "");
  const awb = text(top.match(/class="track-id"[\s\S]*?>([\s\S]*?)<\/span>/)?.[1] || "").replace(
    /^Your Shipment:\s*/i,
    "",
  );
  if (!status || !awb) return notFound();

  const summary = text(top.match(/<p>([\s\S]*?)<\/p>/)?.[1] || "");
  const [updatedAt = "", serviceArea = ""] = summary.split(/\|\s*Service Area:\s*/i);
  const details = html.slice(html.indexOf("More Shipment Details"), html.indexOf("SENDER DETAILS"));
  const sender = party(html.slice(html.indexOf("SENDER DETAILS"), html.indexOf("RECEIVER DETAILS")));
  const receiver = party(html.slice(html.indexOf("RECEIVER DETAILS"), html.indexOf("qr-section")));

  return {
    found: true,
    awb: awb || id,
    status,
    updatedAt: updatedAt.trim(),
    serviceArea: serviceArea.trim().replace(/,(?=\S)/g, ", "),
    bookedOn: labeled(details, "Date of Booking"),
    weight: labeled(details, "Chargeable Weight"),
    pieces: labeled(details, "Number of Pieces"),
    courier: labeled(details, "Courier"),
    sender,
    receiver,
    events: eventsFrom(html),
  };
}

export async function lookupTracking(rawId) {
  const id = String(rawId || "").trim();
  if (!id) return { found: false, error: "Enter a tracking number." };

  const response = await fetch(`${PAGE}${encodeURIComponent(id)}`, {
    headers: {
      Accept: "text/html",
      "User-Agent": "Mozilla/5.0",
    },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) return notFound();
  return parseTracking(await response.text(), id);
}
