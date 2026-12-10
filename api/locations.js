import { getLocations } from "../server/rates.js";

export default async function handler(req, res) {
  const country = req.query?.country || "";
  const pincode = req.query?.pincode || "";
  try {
    const locations = await getLocations(country, pincode);
    res.status(200).json({ locations });
  } catch (error) {
    console.error(error);
    res.status(200).json({ locations: [] });
  }
}
