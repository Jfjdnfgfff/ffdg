import { Router } from "express";
import { generateToken, verifyPassword } from "../lib/auth.js";

const router = Router();

router.post("/auth/login", (req, res) => {
  const { password } = req.body as { password?: string };

  if (!password || !verifyPassword(password)) {
    res.status(401).json({ error: "كلمة السر غير صحيحة" });
    return;
  }

  const token = generateToken();
  res.json({ token });
});

export default router;
