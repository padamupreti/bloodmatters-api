import Activity from "../models/Activity.js"
import ActivityInfo from "../models/ActivityInfo.js"

async function donateController(req, res) {
    const { activityId } = req.body
    const reqUser = req.user

    const activity = await Activity.findOne({
        where: {
            id: activityId,
            status: "Pending",
        },
        include: "doner",
    })
    const { doner } = activity
    if (!doner) {
        const { id: activityInfoId } = await ActivityInfo.findOne({
            attributes: ["id"],
            where: { userId: reqUser.id, selfActivity: true },
        })
        activity.donateInfoId = activityInfoId
    } else if (doner.userId !== reqUser.id)
        return res.status(403).json({
            success: false,
            message: "You do not have permission to accept request.",
        })

    activity.status = "Accepted"
    await activity.save()
    reqUser.status = "Doner"
    await reqUser.save()

    return res.json({
        success: true,
        message: "Request accepted successfully.",
    })
}

export default donateController
