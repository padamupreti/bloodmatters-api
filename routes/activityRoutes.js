import { Op } from "sequelize"
import { Router } from "express"

import User from "../models/User.js"
import Activity from "../models/Activity.js"
import ActivityInfo from "../models/ActivityInfo.js"
import statusSchema from "../schemas/statusSchema.js"
import { getAge } from "../validators/dobValidation.js"
import validate from "../middleware/schemaValidation.js"
import SelfRequestSchema from "../schemas/selfRequest.js"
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

activityRouter.post(
    "/request/self",
    validate(SelfRequestSchema),
    async (req, res) => {
        // Check that requesting user is Idle
        const user = req.user
        if (user.status !== "Idle")
            return res.status(400).json({
                success: false,
                message: "You already have a blood request in progress",
            })

        const { location, userIdDoner } = req.body

        // Optionally accept selected doner's userId (if targeted request)
        const { id: requestInfoId } = await ActivityInfo.findOne({
            attributes: ["id"],
            where: { userId: user.id, selfActivity: true },
        })
        let donateInfoId = null
        if (userIdDoner) {
            let { id: activityInfoId } = await ActivityInfo.findOne({
                attributes: ["id"],
                where: { userId: userIdDoner, selfActivity: true },
            })
            donateInfoId = activityInfoId
        }
        const { id, status } = await Activity.create({
            location,
            requestInfoId,
            donateInfoId,
        })
        user.status = "Requester"
        await user.save()

        res.json({
            success: true,
            activity: {
                id,
                location,
                status,
            },
        })
    },
)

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
