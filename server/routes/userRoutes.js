import express from "express";
import { clerkWebhooks, paymentRozerPay, userCredits, verifyRazorpay } from "../controllers/userController.js";
import authUser from "../middlewares/auth.js";

const userRouter = express.Router()

userRouter.post('/webhooks',clerkWebhooks)
userRouter.get('/credits',authUser,userCredits)
userRouter.post('/pay-razor',authUser,paymentRozerPay)
userRouter.post('/verify-razor',verifyRazorpay)
 
export default userRouter