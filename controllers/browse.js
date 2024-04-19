import { Op } from "sequelize"

import User from "../models/User.js"
import Activity from "../models/Activity.js"
import ActivityInfo from "../models/ActivityInfo.js"
import { getAge } from "../validators/dobValidation.js"
import bloodCompatible from "../validators/compatibilityValidation.js"

async function browseController(req, res) {
    const reqUser = req.user

    // Get Idle users and Requesters
    const users = await User.findAll({
        attributes: ["id", "username", "status"],
        where: {
            id: { [Op.ne]: reqUser.id },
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
        where: { userId: reqUser.id, selfActivity: true },
    })

    // Get information on requesters (pending requests)
    // with no particular doner specified with associated activity
    const pendingRequests = []
    for (let user of requesters) {
        const { id: userId, username } = user
        const activity = (
            await Activity.findAll({
                where: { status: "Pending", donateInfoId: null },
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
}

export default browseController
