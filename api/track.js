import { lookupTracking } from "../server/tracking.js";

export default async function handler(req, res) {
  const id = req.query?.id || "";
  try {
    const result = await lookupTracking(id);
    res.status(200).json(result);
  } catch (error) {
    console.error(error);
    res.status(200).json({
      found: false,
      error: "Failed to fetch tracking data. Please check the tracking ID or try again later.",
    });
  }
}
