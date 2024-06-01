import { Op } from "sequelize"

import User from "../models/User.js"
import Activity from "../models/Activity.js"

async function cancelController(req, res) {
    const { activityId } = req.body
    const reqUser = req.user

    const activity = await Activity.findOne({
        where: {
            id: activityId,
            status: { [Op.in]: ["Pending", "Accepted"] },
        },
        include: ["requester", "doner"],
    })
    const { requester, doner } = activity
    if (requester.userId !== reqUser.id)
        return res.status(403).json({
            success: false,
            message: "You do not have permission to cancel request.",
        })

    activity.status = "Cancelled"
    await activity.save()
    reqUser.status = "Idle"
    await reqUser.save()

    if (doner) {
        const user = await User.findOne({ where: { id: doner.userId } })
        user.status = "Idle"
        await user.save()
    }

    return res.json({
        success: true,
        message: "Request cancelled successfully.",
    })
}

export default cancelController
