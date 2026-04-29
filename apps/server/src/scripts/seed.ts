import "dotenv/config";
import pool from "../db/index.js";
import { getRecentSightingsByRegion, getRegions } from "../services/ebird.js";

//execited with:
//npx tsx src/scripts/seed.ts

const SPECIES = [
  {
    code: "osprey", common: "Osprey", scientific: "Pandion haliaetus"
  },
]

const WESTERN_HEMISPHERE = [
  "MX", "GT", "BZ", "HN", "SV", "NI", "CR", "PA",
  "CO", "VE", "EC", "PE", "BR", "BO", "PY", "UY", "AR", "CL",
  "GY", "SR", "CU", "JM", "HT", "DO", "PR", "TT",
  "BS", "BB", "AG", "DM", "GD", "KN", "LC", "VC",
];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const seed = async () => {
  if (process.env.EBIRD_MODE !== "online") {
    console.log("EBIRD_MODE is not 'online', skipping seed.");
    return;
  };

  const usStates = await getRegions("subnational1", "US");
  const caProvinces = await getRegions("subnational1", "CA");

  const REGIONS = [
    ...usStates.map(r => r.code),
    ...caProvinces.map(r => r.code),
    ...WESTERN_HEMISPHERE,
  ]

  for (const species of SPECIES) {
    const result = await pool.query(
      `SELECT MAX(observation_date) as latest FROM sightings WHERE species_code = $1`,
      [species.code]
    );

    const latest = result.rows[0].latest;
    let back = 30; //default value is a full 30 days

    if (latest) {
      const daysSince = Math.ceil(
        (Date.now() - new Date(latest).getTime()) / (1000 * 60 * 60 * 24)
      )
      back = Math.min(Math.max(daysSince, 1), 30);
      console.log(`Last Obseration: ${latest}. Fetching last ${back} days.`);
    } else {
      console.log(`No existing data. Fetching last 30 days.`);
    }


    await pool.query(
      `INSERT INTO species (species_code, common_name, scientific_name)
       VALUES($1, $2, $3) ON CONFLICT DO NOTHING`,
      [species.code, species.common, species.scientific]
    );

    console.log(`Fetching from ${REGIONS.length} regions...`);

    for (const region of REGIONS) {
      console.log(`Fetching ${species.code} in ${region}...`);
      const sightings = await getRecentSightingsByRegion(region, species.code, back);

      await delay(500);

      for (const s of sightings) {
        await pool.query(
          `INSERT INTO sightings (species_code, lat, lng, observation_date, how_many, location_name, location_id, sub_id)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (sub_id) DO NOTHING`,
          [s.speciesCode, s.lat, s.lng, s.obsDt, s.howMany ?? null, s.locName, s.locId, s.subId]
        );
      }
    }
  }

  console.log("Seed complete.");
  await pool.end();
}

seed();