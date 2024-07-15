import { Op } from "sequelize"

import User from "../models/User.js"
import Location from "../models/Location.js"
import Activity from "../models/Activity.js"
import ActivityInfo from "../models/ActivityInfo.js"
import { getAge } from "../validators/dobValidation.js"
import bloodCompatible from "../validators/compatibilityValidation.js"

async function browseController(req, res) {
    const reqUser = req.user

    // Get requesting user's information
    const { id: activityInfoId, bloodGroup: userBloodGroup } =
        await ActivityInfo.findOne({
            attributes: ["id", "bloodGroup"],
            where: { userId: reqUser.id, selfActivity: true },
        })

    // Ensure no targeted requests to user
    const activity = await Activity.findOne({
        where: { status: "Pending", donateInfoId: activityInfoId },
    })
    if (activity)
        return res.status(400).json({
            success: false,
            message:
                "You are engaged in a blood donation or request in progress.",
        })

    // Get idle users and global requesters
    const users = await User.findAll({
        attributes: ["id", "username", "status"],
        where: {
            id: { [Op.ne]: reqUser.id },
            status: { [Op.ne]: "Doner" },
        },
    })
    const requesters = users.filter((user) => user.status === "Requester")
    const idle = users.filter((user) => user.status === "Idle")
    const activities = []

    // Get information on global requesters
    for (let user of requesters) {
        const { id: userId, username } = user
        const activity = (
            await Activity.findAll({
                where: { status: "Pending", donateInfoId: null },
                include: "requester",
            })
        ).find((activity) => activity.requester.userId === userId)

        // Ignore if user has requester status because of targeted request
        if (activity === undefined) continue

        const { id: activityId, location, requester } = activity
        const {
            id: activityInfoId,
            selfActivity,
            firstName,
            lastName,
            dob,
            gender,
            bloodGroup,
        } = requester

        // Ignore if blood group is not compatible with current user
        if (!bloodCompatible(bloodGroup, userBloodGroup)) continue

        activities.push({
            id: activityId,
            location,
            requester: {
                id: activityInfoId,
                selfActivity,
                user: { id: userId, username },
                fullName: `${firstName} ${lastName}`,
                age: await getAge(dob),
                gender,
                bloodGroup,
            },
        })
    }

    // Get information on Idle users (potential doners)
    for (let user of idle) {
        const { id: userId, username } = user
        const {
            id: activityInfoId,
            firstName,
            lastName,
            dob,
            gender,
            bloodGroup,
        } = await ActivityInfo.findOne({
            attributes: [
                "id",
                "firstName",
                "lastName",
                "dob",
                "gender",
                "bloodGroup",
            ],
            where: { userId, selfActivity: true },
        })

        const { address } = await Location.findOne({
            attributes: ["address"],
            where: { userId },
        })

        activities.push({
            id: null,
            location: address,
            doner: {
                id: activityInfoId,
                selfActivity: true,
                user: { id: userId, username },
                fullName: `${firstName} ${lastName}`,
                age: await getAge(dob),
                gender,
                bloodGroup,
            },
        })
    }

    res.json({
        success: true,
        userId: reqUser.id,
        bloodGroup: userBloodGroup,
        activities,
    })
}

export default browseController
