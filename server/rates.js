const PAGE = "https://www.garudavega.com/international-courier-service-rates";
const UA = "Mozilla/5.0";

const PACKAGES = {
  docs: { id: "1", label: "Docs" },
  "non-docs": { id: "2", label: "Non Docs" },
  commercial: { id: "3", label: "Commercial" },
};

function cookieHeader(response) {
  if (typeof response.headers.getSetCookie === "function") {
    return response.headers
      .getSetCookie()
      .map((item) => item.split(";")[0])
      .join("; ");
  }
  return response.headers.get("set-cookie") || "";
}

async function openSession() {
  const response = await fetch(PAGE, {
    headers: { "User-Agent": UA, Accept: "text/html" },
    signal: AbortSignal.timeout(20000),
  });
  const html = await response.text();
  const token = html.match(/name="csrf-token" content="([^"]+)"/)?.[1];
  if (!response.ok || !token) {
    throw new Error("Could not start a rate session.");
  }
  return { token, cookie: cookieHeader(response) };
}

async function postForm(session, path, fields) {
  const response = await fetch(`https://www.garudavega.com${path}`, {
    method: "POST",
    headers: {
      "User-Agent": UA,
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
      "X-CSRF-TOKEN": session.token,
      "X-Requested-With": "XMLHttpRequest",
      Origin: "https://www.garudavega.com",
      Referer: PAGE,
      Cookie: session.cookie,
    },
    body: new URLSearchParams(fields),
    signal: AbortSignal.timeout(30000),
  });
  const text = await response.text();
  try {
    return { ok: response.ok, status: response.status, data: JSON.parse(text) };
  } catch {
    return { ok: false, status: response.status, data: null };
  }
}

async function countryInfo(countryName) {
  const response = await fetch(
    `${PAGE}/get_country_info?country_name=${encodeURIComponent(countryName)}`,
    {
      headers: { "User-Agent": UA, Accept: "application/json" },
      signal: AbortSignal.timeout(20000),
    },
  );
  if (!response.ok) return null;
  return response.json();
}

export async function getLocations(countryName, pincode) {
  const code = String(pincode || "").trim();
  if (!/^\d{4}$/.test(code)) return [];
  const info = await countryInfo(countryName);
  if (!info?.country_code) return [];
  const session = await openSession();
  const result = await postForm(session, "/get-location-by-pincode", {
    pincode: code,
    countryCode: info.country_code,
  });
  const rows = Array.isArray(result.data) ? result.data : [];
  const seen = new Set();
  return rows
    .filter((row) => {
      if (!row?.LcnId || seen.has(row.LcnId)) return false;
      seen.add(row.LcnId);
      return true;
    })
    .map((row) => ({
      id: String(row.LcnId),
      name: row.LcnDescription,
      state: row.StateName || "",
    }));
}

export async function getRates(input = {}) {
  const countryName = String(input.countryName || "").trim();
  const packageInfo = PACKAGES[input.packageType];
  const weight = Number(input.weight);
  const medicine = input.containsMedicine === "yes" || input.containsMedicine === "1";

  if (!countryName || !packageInfo || !Number.isFinite(weight) || weight <= 0 || weight > 70) {
    return { success: false, message: "Check the destination, weight, and package type." };
  }
  if (medicine && weight !== 0.5 && weight !== 1) {
    return { success: false, message: "Medicine parcels can be quoted at 0.5 kg or 1 kg." };
  }

  const info = await countryInfo(countryName);
  if (!info?.country_code) {
    return { success: false, message: "That destination is not available for an instant rate." };
  }

  const session = await openSession();
  const quoted = await postForm(session, "/international-courier-service-rates/get-rates", {
    country_code: info.country_code,
    is_medicine: medicine ? "1" : "0",
    weight: String(weight),
    doctype: packageInfo.label,
    dest_pincode: input.pincode || "",
    dest_city: input.city || "",
  });

  if (quoted.status === 419) {
    return { success: false, message: "The rate service needs a moment. Please try again." };
  }
  if (!quoted.data?.success) {
    return {
      success: false,
      message: "Rates are unavailable right now. WhatsApp the branch and we will price it for you.",
    };
  }

  const rates = (quoted.data.rates || [])
    .filter((row) => String(row.IsError).toLowerCase() !== "true" && !row.ErrorMessage)
    .map((row) => ({
      service: row.ServicesName || "Service",
      tat: row.TAT || "",
      shipping: Number(row.SubTotal) || 0,
      gst: Number(row.TotalTax) || 0,
      perKg: Number(row.PerKgRate) || 0,
      total: Number(row.GrandTotal) || 0,
    }))
    .sort((left, right) => left.total - right.total);

  try {
    await postForm(session, "/international-courier-service-rates/save-enquiry", {
      country_id: String(info.id || input.countryId || ""),
      country_name: countryName,
      has_medicine: medicine ? "1" : "0",
      weight: String(quoted.data.weight || weight),
      package_type_id: packageInfo.id,
      lcn_id: input.lcnId || "",
      pincode: input.pincode || "",
      lcn_info: "",
      city_name: input.city || "",
    });
  } catch {
    // The price list is still useful if saving the enquiry fails.
  }

  return {
    success: true,
    weight: quoted.data.weight || weight,
    country: countryName,
    rates,
  };
}
