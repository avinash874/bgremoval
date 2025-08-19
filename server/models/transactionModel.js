import mongoose from "mongoose";
// import plans from "razorpay/dist/types/plans";

const transactionSchema = new mongoose.Schema({
    clerkId:{ type: String, required: true },
    plan:{ type: String, required: true },
    amount:{ type: Number, required: true },
    credits:{ type: Number, required: true },
    payment:{ type: Boolean, required: false },
    date : { type: Number },
}) 

const transactionModel = mongoose.models.transaction || mongoose.model('transaction',transactionSchema)

export default transactionModel;