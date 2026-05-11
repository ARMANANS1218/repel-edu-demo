import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import tenantsRouter from "./tenants";
import plansRouter from "./plans";
import usersRouter from "./users";
import studentsRouter from "./students";
import teachersRouter from "./teachers";
import classesRouter from "./classes";
import attendanceRouter from "./attendance";
import examsRouter from "./exams";
import feesRouter from "./fees";
import announcementsRouter from "./announcements";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(tenantsRouter);
router.use(plansRouter);
router.use(usersRouter);
router.use(studentsRouter);
router.use(teachersRouter);
router.use(classesRouter);
router.use(attendanceRouter);
router.use(examsRouter);
router.use(feesRouter);
router.use(announcementsRouter);
router.use(dashboardRouter);

export default router;
