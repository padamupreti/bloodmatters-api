import { Op } from "sequelize"
import { Router } from "express"

import User from "../models/User.js"
import Activity from "../models/Activity.js"
import ActivityInfo from "../models/ActivityInfo.js"
import statusSchema from "../schemas/statusSchema.js"
import { getAge } from "../validators/dobValidation.js"
import validate from "../middleware/schemaValidation.js"
import authMiddleware from "../middleware/authMiddleware.js"
import bloodCompatible from "../validators/compatibilityValidation.js"

const activityRouter = Router()

activityRouter.use(authMiddleware)

activityRouter.get("/browse", async (req, res) => {
    // Get Idle users and Requesters
    const users = await User.findAll({
        attributes: ["id", "username", "status"],
        where: {
            id: { [Op.ne]: req.user.id },
            status: { [Op.ne]: "Doner" },
        },
    })
    const idle = users.filter((user) => user.status === "Idle")
    const requesters = users.filter((user) => user.status === "Requester")

    // Get information on Idle users (potential doners)
    const idleUsers = []
    for (let user of idle) {
        const { id: userId, username } = user
        const { firstName, lastName, dob, gender, bloodGroup } =
            await ActivityInfo.findOne({
                attributes: [
                    "firstName",
                    "lastName",
                    "dob",
                    "gender",
                    "bloodGroup",
                ],
                where: { userId, selfActivity: true },
            })

        idleUsers.push({
            userId,
            username,
            fullName: `${firstName} ${lastName}`,
            age: await getAge(dob),
            gender,
            bloodGroup,
        })
    }

    // Get blood group of requesting user
    const { bloodGroup: userBloodGroup } = await ActivityInfo.findOne({
        attributes: ["bloodGroup"],
        where: { userId: req.user.id, selfActivity: true },
    })

    // Get information on requesters (pending requests) and associated activity
    const pendingRequests = []
    for (let user of requesters) {
        const { id: userId, username } = user
        const activity = (
            await Activity.findAll({
                where: { status: "Pending" },
                include: "requester",
            })
        ).find((activity) => activity.requester.userId === userId)

        if (activity === undefined) continue

        const { selfActivity, firstName, lastName, dob, gender, bloodGroup } =
            activity.requester

        if (!bloodCompatible(bloodGroup, userBloodGroup)) continue

        pendingRequests.push({
            activityId: activity.id,
            selfActivity,
            userId,
            username,
            fullName: `${firstName} ${lastName}`,
            age: await getAge(dob),
            gender,
            bloodGroup,
        })
    }

    res.json({
        success: true,
        bloodGroup: userBloodGroup,
        idleUsers,
        pendingRequests,
    })
})

activityRouter.post("/status", validate(statusSchema), async (req, res) => {
    const { status } = req.body
    const user = req.user
    user.status = status
    await user.save()
    res.json({
        success: true,
        message: `Changed your status to ${status}`,
    })
})

export default activityRouter
