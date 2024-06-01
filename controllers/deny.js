import User from "../models/User.js"
import Activity from "../models/Activity.js"

async function denyController(req, res) {
    const { activityId } = req.body
    const reqUser = req.user

    const activity = await Activity.findOne({
        where: {
            id: activityId,
            status: "Pending",
        },
        include: ["requester", "doner"],
    })
    const { requester, doner } = activity
    const badReqResponse = {
        success: false,
        message: "You do not have permission to deny request.",
    }
    if (!doner) return res.status(403).json(badReqResponse)
    else if (doner.userId !== reqUser.id)
        return res.status(403).json(badReqResponse)

    activity.status = "Denied"
    await activity.save()
    const user = await User.findOne({ where: { id: requester.userId } })
    user.status = "Idle"
    await user.save()

    return res.json({
        success: true,
        message: "Request denied successfully.",
    })
}

export default denyController
