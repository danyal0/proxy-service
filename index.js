import express from "express";
import cors from "cors";
import fetch from "node-fetch";

const app = express();
const PORT = process.env.PORT || 3000;

// FRONTEND ORIGIN (your React/Next URL)
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN;

// INTERNAL BACKEND URL (your .railway.internal or private IP)
const BACKEND_URL = process.env.BACKEND_URL;

app.use(express.json());

// CORS only here
app.use(
  cors({
    origin: FRONTEND_ORIGIN,
    credentials: true,
  })
);

// Example proxy route: /api/* → backend /api/*
app.use("/api", async (req, res) => {
  try {
    const url = `${BACKEND_URL}${req.originalUrl}`;
    const options = {
      method: req.method,
      headers: {
        ...req.headers,
        host: undefined, // avoid forwarding host
        origin: undefined,
        referer: undefined,
      },
      body: ["GET", "HEAD"].includes(req.method) ? undefined : JSON.stringify(req.body),
    };

    const r = await fetch(url, options);
    const text = await r.text();
    res.status(r.status);
    for (const [k, v] of r.headers.entries()) {
      if (k.toLowerCase() === "content-type") res.setHeader(k, v);
    }
    res.send(text);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Proxy error" });
  }
});

app.listen(PORT, () => {
  console.log("Proxy listening on", PORT);
});