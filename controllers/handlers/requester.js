import { Op } from "sequelize"

import Activity from "../../models/Activity.js"
import minActivityInfo from "../../utils/resMinifier.js"

async function requesterHandler(userId, status) {
    const activity = (
        await Activity.findAll({
            attributes: ["id", "location", "status", "donateInfoId"],
            where: { status: { [Op.in]: ["Pending", "Accepted"] } },
            include: "requester",
        })
    ).find((activity) => activity.requester.userId === userId)

    const { id: activityId, location, status: activityStatus } = activity
    const doner = await activity.getDoner()

    return {
        success: true,
        status,
        doner: await minActivityInfo(doner),
        activities: [
            {
                id: activityId,
                location,
                status: activityStatus,
            },
        ],
    }
}

export default requesterHandler
