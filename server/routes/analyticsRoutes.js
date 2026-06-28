import express from "express";
import authUser from "../middlewares/auth.js";
import { getAnalytics } from "../controllers/analyticsController.js";

const analyticsRouter = express.Router();

analyticsRouter.get("/", authUser, getAnalytics);

export default analyticsRouter;
