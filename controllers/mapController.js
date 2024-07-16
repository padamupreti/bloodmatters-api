import { Op } from "sequelize"

import User from "../models/User.js"
import Location from "../models/Location.js"
import Activity from "../models/Activity.js"
import ActivityInfo from "../models/ActivityInfo.js"
import { getAge } from "../validators/dobValidation.js"

async function mapController(req, res) {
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

    // Get idle users
    const users = await User.findAll({
        attributes: ["id", "username", "status"],
        where: {
            id: { [Op.ne]: reqUser.id },
            status: "Idle",
        },
    })

    const activities = []
    for (let user of users) {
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

        const location = (
            await Location.findOne({
                attributes: ["latitude", "longitude", "address"],
                where: { userId },
            })
        ).toJSON()

        activities.push({
            id: null,
            location,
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
        activities,
    })
}

export default mapController
