import User from "../models/User.js"
import Activity from "../models/Activity.js"

async function completeController(req, res) {
    const { activityId } = req.body
    const reqUser = req.user

    const activity = await Activity.findOne({
        where: {
            id: activityId,
            status: "Accepted",
        },
        include: ["requester", "doner"],
    })
    const { requester, doner } = activity
    if (requester.userId !== reqUser.id)
        return res.status(403).json({
            success: false,
            message: "You do not have permission to complete request.",
        })

    activity.status = "Completed"
    await activity.save()
    reqUser.status = "Idle"
    await reqUser.save()
    const user = await User.findOne({ where: { id: doner.userId } })
    user.status = "Idle"
    await user.save()

    return res.json({
        success: true,
        message: "Request completed successfully.",
    })
}

export default completeController
