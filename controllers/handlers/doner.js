import Activity from "../../models/Activity.js"
import ActivityInfo from "../../models/ActivityInfo.js"
import minActivityInfo from "../../utils/resMinifier.js"

async function donerHandler(userId, status) {
    const { id: activityInfoId } = await ActivityInfo.findOne({
        where: { userId, selfActivity: true },
    })
    const {
        id: activityId,
        location,
        status: activityStatus,
        requester,
    } = await Activity.findOne({
        attributes: ["id", "location", "status"],
        where: {
            status: "Accepted",
            donateInfoId: activityInfoId,
        },
        include: "requester",
    })

    return {
        success: true,
        status,
        activities: [
            {
                id: activityId,
                location,
                status: activityStatus,
                requester: await minActivityInfo(requester),
            },
        ],
    }
}

export default donerHandler
