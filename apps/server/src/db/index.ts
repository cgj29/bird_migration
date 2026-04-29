import pg from "pg";

const pool = new pg.Pool({
  database: "bird_migration",
});

export default pool;