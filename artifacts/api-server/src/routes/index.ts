import { Router, type IRouter } from "express";
import healthRouter from "./health";
import volunteersRouter from "./volunteers";
import contactsRouter from "./contacts";
import geminiRouter from "./gemini";

const router: IRouter = Router();

router.use(healthRouter);
router.use(volunteersRouter);
router.use(contactsRouter);
router.use(geminiRouter);

export default router;
