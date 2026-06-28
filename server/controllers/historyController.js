import imageHistoryModel from "../models/imageHistoryModel.js";
import userModel from "../models/userModel.js";

const getUser = async (clerkId) => {
    return userModel.findOne({ clerkId });
};

// GET /api/history — logged-in user's history, newest first, paginated
const getUserHistory = async (req, res) => {
    try {
        const { clerkId } = req.body;
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const user = await getUser(clerkId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        const filter = { userId: user._id };

        const [history, total] = await Promise.all([
            imageHistoryModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            imageHistoryModel.countDocuments(filter),
        ]);

        res.json({
            success: true,
            history,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit) || 1,
            },
        });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};

// GET /api/history/:id — single history item
const getHistoryItem = async (req, res) => {
    try {
        const { clerkId } = req.body;
        const { id } = req.params;

        const user = await getUser(clerkId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        const item = await imageHistoryModel.findOne({ _id: id, userId: user._id });
        if (!item) {
            return res.json({ success: false, message: "History not found" });
        }

        res.json({ success: true, history: item });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};

// DELETE /api/history/:id — delete only if owned by logged-in user
const deleteHistory = async (req, res) => {
    try {
        const { clerkId } = req.body;
        const { id } = req.params;

        const user = await getUser(clerkId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        const deleted = await imageHistoryModel.findOneAndDelete({ _id: id, userId: user._id });
        if (!deleted) {
            return res.json({ success: false, message: "History not found" });
        }

        res.json({ success: true, message: "History deleted successfully" });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};

export { getUserHistory, getHistoryItem, deleteHistory };
