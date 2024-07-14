import Activity from "../models/Activity.js"
import ActivityInfo from "../models/ActivityInfo.js"

async function checkTargeted(req, res) {
    const reqUser = req.user

    // Get requesting user's information
    const { id: activityInfoId } = await ActivityInfo.findOne({
        attributes: ["id"],
        where: { userId: reqUser.id, selfActivity: true },
    })

    // Ensure no targeted requests to user
    const activity = await Activity.findOne({
        where: { status: "Pending", donateInfoId: activityInfoId },
    })
    if (activity)
        return res.status(400).json({
            success: false,
            message:
                "You are engaged in a blood donation or request in progress.",
        })

    res.json({
        success: true,
        message: "You are free to make requests or browse.",
    })
}

export default checkTargeted
