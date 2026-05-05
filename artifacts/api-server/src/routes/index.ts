import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import profileRouter from "./profile";
import foodRouter from "./food";
import exercisesRouter from "./exercises";
import workoutsRouter from "./workouts";
import dashboardRouter from "./dashboard";
import planRouter from "./plan";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(profileRouter);
router.use(foodRouter);
router.use(exercisesRouter);
router.use(workoutsRouter);
router.use(dashboardRouter);
router.use(planRouter);

export default router;
