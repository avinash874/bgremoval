import mongoose from "mongoose";

const imageHistorySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    originalImage: { type: String, required: true },
    processedImage: { type: String, required: true },
    creditsUsed: { type: Number, default: 1 },
}, { timestamps: true });

const imageHistoryModel = mongoose.models.imageHistory || mongoose.model("imageHistory", imageHistorySchema);

export default imageHistoryModel;
