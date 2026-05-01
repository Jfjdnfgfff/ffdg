import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, insertOrderSchema, orderStatusValues } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth.js";

const router = Router();

router.get("/orders", requireAuth, async (req, res) => {
  try {
    const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
    res.json(orders);
  } catch (err) {
    req.log.error(err, "Failed to fetch orders");
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/orders", async (req, res) => {
  try {
    const parsed = insertOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues });
      return;
    }
    const [order] = await db.insert(ordersTable).values(parsed.data).returning();
    res.status(201).json(order);
  } catch (err) {
    req.log.error(err, "Failed to create order");
    res.status(500).json({ error: "Server error" });
  }
});

router.patch("/orders/:id/status", requireAuth, async (req, res) => {
  const id = Number(req.params["id"]);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { status } = req.body as { status?: string };
  if (!status || !orderStatusValues.includes(status as typeof orderStatusValues[number])) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }

  try {
    const [order] = await db.update(ordersTable)
      .set({ status: status as typeof orderStatusValues[number] })
      .where(eq(ordersTable.id, id))
      .returning();
    if (!order) { res.status(404).json({ error: "Not found" }); return; }
    res.json(order);
  } catch (err) {
    req.log.error(err, "Failed to update order status");
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/orders/:id", requireAuth, async (req, res) => {
  const id = Number(req.params["id"]);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  try {
    await db.delete(ordersTable).where(eq(ordersTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err, "Failed to delete order");
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
