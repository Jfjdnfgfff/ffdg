import { Router } from "express";
import { db } from "@workspace/db";
import { settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";

const router = Router();

router.get("/settings", async (req, res) => {
  try {
    const rows = await db.select().from(settingsTable);
    const settings: Record<string, string> = {};
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    res.json(settings);
  } catch (err) {
    req.log.error(err, "Failed to fetch settings");
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/settings", requireAuth, async (req, res) => {
  const updates = req.body as Record<string, string>;

  if (typeof updates !== "object" || Array.isArray(updates)) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }

  try {
    for (const [key, value] of Object.entries(updates)) {
      if (typeof value !== "string") continue;
      await db.insert(settingsTable)
        .values({ key, value })
        .onConflictDoUpdate({ target: settingsTable.key, set: { value, updatedAt: new Date() } });
    }
    const rows = await db.select().from(settingsTable);
    const settings: Record<string, string> = {};
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    res.json(settings);
  } catch (err) {
    req.log.error(err, "Failed to update settings");
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
