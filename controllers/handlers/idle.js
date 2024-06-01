import Activity from "../../models/Activity.js"
import ActivityInfo from "../../models/ActivityInfo.js"
import minActivityInfo from "../../utils/resMinifier.js"

async function idleHandler(userId, status) {
    const { id: activityInfoId } = await ActivityInfo.findOne({
        where: { userId, selfActivity: true },
    })
    const activities = await Activity.findAll({
        attributes: ["id", "location", "status"],
        where: {
            status: "Pending",
            donateInfoId: activityInfoId,
        },
        include: "requester",
    })

    const resActivitites = []
    for (let activity of activities) {
        const {
            id: activityId,
            location,
            status: activityStatus,
            requester,
        } = activity

        resActivitites.push({
            id: activityId,
            location,
            status: activityStatus,
            requester: await minActivityInfo(requester),
        })
    }

    return {
        success: true,
        status,
        activities: resActivitites,
    }
}

export default idleHandler
