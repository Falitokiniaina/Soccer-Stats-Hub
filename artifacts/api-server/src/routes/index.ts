import { Router, type IRouter } from "express";
import healthRouter from "./health";
import matchesRouter from "./matches";
import predictionsRouter from "./predictions";
import newsRouter from "./news";
import eventsRouter from "./events";
import associationsRouter from "./associations";
import sponsorshipsRouter from "./sponsorships";
import blogRouter from "./blog";
import donationsRouter from "./donations";
import affiliateRouter from "./affiliate";
import adminRouter from "./admin";
import chatRouter from "./chat";
import userRouter from "./user";
import partnersRouter from "./partners";
import contactRouter from "./contact";

const router: IRouter = Router();

router.use(healthRouter);
router.use(matchesRouter);
router.use(predictionsRouter);
router.use(newsRouter);
router.use(eventsRouter);
router.use(associationsRouter);
router.use(sponsorshipsRouter);
router.use(blogRouter);
router.use(donationsRouter);
router.use(affiliateRouter);
router.use(adminRouter);
router.use(chatRouter);
router.use(userRouter);
router.use(partnersRouter);
router.use(contactRouter);

export default router;
