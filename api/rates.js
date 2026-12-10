import { getRates } from "../server/rates.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ success: false, message: "Method not allowed" });
    return;
  }
  try {
    const result = await getRates(req.body || {});
    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Rates are unavailable right now. WhatsApp the branch and we will price it for you.",
    });
  }
}
