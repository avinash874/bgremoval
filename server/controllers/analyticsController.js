import imageHistoryModel from "../models/imageHistoryModel.js";
import transactionModel from "../models/transactionModel.js";
import userModel from "../models/userModel.js";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const buildMonthlySeries = (aggregated, valueKey, months = 6) => {
    const now = new Date();
    const series = [];

    for (let i = months - 1; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const year = date.getFullYear();
        const month = date.getMonth() + 1;

        const match = aggregated.find(
            (item) => item._id.year === year && item._id.month === month
        );

        series.push({
            label: `${MONTH_LABELS[date.getMonth()]} ${String(year).slice(2)}`,
            month: MONTH_LABELS[date.getMonth()],
            year,
            value: match ? match[valueKey] : 0,
        });
    }

    return series;
};

const getAnalytics = async (req, res) => {
    try {
        const { clerkId } = req.body;

        const user = await userModel.findOne({ clerkId });
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
        sixMonthsAgo.setDate(1);
        sixMonthsAgo.setHours(0, 0, 0, 0);

        const [
            imagesProcessed,
            creditsUsedAgg,
            moneySpentAgg,
            monthlyImagesAgg,
            monthlyCreditsAgg,
            recentHistory,
        ] = await Promise.all([
            imageHistoryModel.countDocuments({ userId: user._id }),
            imageHistoryModel.aggregate([
                { $match: { userId: user._id } },
                { $group: { _id: null, total: { $sum: "$creditsUsed" } } },
            ]),
            transactionModel.aggregate([
                { $match: { clerkId, payment: true } },
                { $group: { _id: null, total: { $sum: "$amount" } } },
            ]),
            imageHistoryModel.aggregate([
                { $match: { userId: user._id, createdAt: { $gte: sixMonthsAgo } } },
                {
                    $group: {
                        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
                        count: { $sum: 1 },
                    },
                },
                { $sort: { "_id.year": 1, "_id.month": 1 } },
            ]),
            imageHistoryModel.aggregate([
                { $match: { userId: user._id, createdAt: { $gte: sixMonthsAgo } } },
                {
                    $group: {
                        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
                        total: { $sum: "$creditsUsed" },
                    },
                },
                { $sort: { "_id.year": 1, "_id.month": 1 } },
            ]),
            imageHistoryModel
                .find({ userId: user._id })
                .sort({ createdAt: -1 })
                .limit(5)
                .select("processedImage createdAt"),
        ]);

        const creditsUsed = creditsUsedAgg[0]?.total || 0;
        const moneySpent = moneySpentAgg[0]?.total || 0;
        const memberSince = user._id.getTimestamp();

        res.json({
            success: true,
            analytics: {
                creditsRemaining: user.creditBalance,
                imagesProcessed,
                creditsUsed,
                moneySpent,
                memberSince,
                charts: {
                    imagesPerMonth: buildMonthlySeries(monthlyImagesAgg, "count"),
                    creditsPerMonth: buildMonthlySeries(monthlyCreditsAgg, "total"),
                },
                recentHistory,
            },
        });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};

export { getAnalytics };
