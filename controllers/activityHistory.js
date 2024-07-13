import { Op } from "sequelize"

import Activity from "../models/Activity.js"
import minActivityInfo from "../utils/resMinifier.js"

async function historyController(req, res) {
    const reqUser = req.user

    const resActivities = []
    const activities = await Activity.findAll({
        where: {
            status: { [Op.in]: ["Completed", "Cancelled", "Denied"] },
        },
        order: [["updatedAt", "DESC"]],
        include: ["requester", "doner"],
    })

    for (let activity of activities) {
        let asDoner
        const { location, status, requester, doner, updatedAt } = activity
        if (requester !== null && requester.userId === reqUser.id) {
            asDoner = false
            resActivities.push({
                location,
                status,
                asDoner,
                updatedAt,
                doner: await minActivityInfo(doner),
            })
        } else if (doner !== null && doner.userId === reqUser.id) {
            asDoner = true
            resActivities.push({
                location,
                status,
                asDoner,
                updatedAt,
                requester: await minActivityInfo(requester),
            })
        }
    }

    res.json({
        success: true,
        activities: resActivities,
    })
}

export default historyController
