import { Router, type IRouter } from "express";
import healthRouter from "./health";
import resumeRouter from "./resume";
import extractRouter from "./resume/extract";

const router: IRouter = Router();

router.use(healthRouter);
router.use(extractRouter);
router.use(resumeRouter);

export default router;
