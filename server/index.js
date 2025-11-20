import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pg from "pg";
import { nanoid } from "nanoid";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// ---------- CREATE TABLE IF NOT EXISTS ----------
const createTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS urls (
      id SERIAL PRIMARY KEY,
      short_id VARCHAR(20) NOT NULL,
      original_url TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

createTable();

// ---------- POST /shorten ----------
app.post("/shorten", async (req, res) => {
  try {
    const { originalUrl } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ error: "URL is required" });
    }

    const shortId = nanoid(6);

    const result = await pool.query(
      `INSERT INTO urls (short_id, original_url) VALUES ($1, $2) RETURNING short_id`,
      [shortId, originalUrl]
    );

    const domain = "http://localhost:5000";

    res.json({ shortUrl: `${domain}/${result.rows[0].short_id}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// ---------- REDIRECT SHORT URL ----------
app.get("/:shortId", async (req, res) => {
  try {
    const { shortId } = req.params;

    const result = await pool.query(
      `SELECT original_url FROM urls WHERE short_id = $1`,
      [shortId]
    );

    if (result.rowCount === 0) {
      return res.status(404).send("URL not found");
    }

    res.redirect(result.rows[0].original_url);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
});

// ---------- START SERVER ----------
app.listen(process.env.PORT || 5000, () =>
  console.log(`Backend running on port ${process.env.PORT}`)
);
