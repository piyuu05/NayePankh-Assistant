import { Router, type IRouter } from "express";
import { db, contactsTable } from "@workspace/db";
import { CreateContactBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/contacts", async (req, res): Promise<void> => {
  const parsed = CreateContactBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid contact submission body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, email, subject, message } = parsed.data;

  const [contact] = await db
    .insert(contactsTable)
    .values({ name, email, subject, message })
    .returning();

  req.log.info({ contactId: contact.id, email }, "New contact submission");
  res.status(201).json(contact);
});

router.get("/contacts", async (req, res): Promise<void> => {
  const contacts = await db
    .select()
    .from(contactsTable)
    .orderBy(contactsTable.createdAt);

  req.log.info({ count: contacts.length }, "Listed contacts");
  res.json(contacts);
});

export default router;
