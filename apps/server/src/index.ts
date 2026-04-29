import "dotenv/config";
import express from "express";

import pool from "./db/index.js";

const app = express();
const PORT = 3000;

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok"
  });
})



app.get('/api/sightings', async (_req, res) => {
  const result = await pool.query(
    "SELECT species_code, lat, lng, observation_date, how_many, location_name FROM sightings"
  );
  res.json(result.rows);
})

app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});
