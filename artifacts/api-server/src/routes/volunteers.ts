import { Router, type IRouter } from "express";
import { db, volunteersTable } from "@workspace/db";
import { CreateVolunteerBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/volunteers", async (req, res): Promise<void> => {
  const parsed = CreateVolunteerBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid volunteer registration body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { fullName, email, phone, city, age, occupation, availability, skills, message } = parsed.data;

  const [volunteer] = await db
    .insert(volunteersTable)
    .values({ fullName, email, phone, city, age, occupation, availability, skills, message })
    .returning();

  req.log.info({ volunteerId: volunteer.id, email }, "New volunteer registered");
  res.status(201).json(volunteer);
});

router.get("/volunteers", async (req, res): Promise<void> => {
  const volunteers = await db
    .select()
    .from(volunteersTable)
    .orderBy(volunteersTable.createdAt);

  req.log.info({ count: volunteers.length }, "Listed volunteers");
  res.json(volunteers);
});

export default router;
