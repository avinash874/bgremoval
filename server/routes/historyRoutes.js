import express from "express";
import authUser from "../middlewares/auth.js";
import { getUserHistory, getHistoryItem, deleteHistory } from "../controllers/historyController.js";

const historyRouter = express.Router();

historyRouter.get("/", authUser, getUserHistory);
historyRouter.get("/:id", authUser, getHistoryItem);
historyRouter.delete("/:id", authUser, deleteHistory);

export default historyRouter;
