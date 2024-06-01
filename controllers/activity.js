import { Op } from "sequelize"

import Activity from "../models/Activity.js"
import ActivityInfo from "../models/ActivityInfo.js"
import minActivityInfo from "../utils/resMinifier.js"

async function activityController(req, res) {
    const { id: userId, status } = req.user

    if (status == "Requester") {
        const activity = (
            await Activity.findAll({
                attributes: ["id", "location", "status", "donateInfoId"],
                where: { status: { [Op.in]: ["Pending", "Accepted"] } },
                include: "requester",
            })
        ).find((activity) => activity.requester.userId === userId)

        const { id: activityId, location, status: activityStatus } = activity
        const doner = await activity.getDoner()

        return res.json({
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
        })
    } else if (status == "Doner") {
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

        return res.json({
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
        })
    } else if (status == "Idle") {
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

        return res.json({
            success: true,
            status,
            activities: resActivitites,
        })
    }
}

export default activityController
