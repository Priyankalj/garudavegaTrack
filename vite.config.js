import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { getLocations, getRates } from "./server/rates.js";
import { lookupTracking } from "./server/tracking.js";

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function localApi() {
  return {
    name: "garudavega-local-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || "";
        if (!url.startsWith("/api/")) {
          next();
          return;
        }

        const parsed = new URL(url, "http://localhost");
        res.setHeader("Content-Type", "application/json");

        try {
          if (parsed.pathname === "/api/locations") {
            const locations = await getLocations(
              parsed.searchParams.get("country"),
              parsed.searchParams.get("pincode"),
            );
            res.end(JSON.stringify({ locations }));
            return;
          }

          if (parsed.pathname === "/api/rates") {
            if (req.method !== "POST") {
              res.statusCode = 405;
              res.end(JSON.stringify({ success: false, message: "Method not allowed" }));
              return;
            }
            const body = await readBody(req);
            const result = await getRates(body);
            res.statusCode = result.success ? 200 : 400;
            res.end(JSON.stringify(result));
            return;
          }

          if (parsed.pathname === "/api/track") {
            const result = await lookupTracking(parsed.searchParams.get("id"));
            res.end(JSON.stringify(result));
            return;
          }

          next();
        } catch (error) {
          console.error(error);
          res.statusCode = 500;
          res.end(
            JSON.stringify({
              found: false,
              success: false,
              error: "Failed to fetch tracking data. Please check the tracking ID or try again later.",
            }),
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApi()],
});
