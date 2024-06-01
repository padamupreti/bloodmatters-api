import ActivityInfo from "../models/ActivityInfo.js"
import { getAge } from "../validators/dobValidation.js"

async function profileController(req, res) {
    const { id: userId, username, status, email, contact } = req.user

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

    res.json({
        success: true,
        id: activityInfoId,
        selfActivity: true,
        user: {
            id: userId,
            username,
            status,
            email,
            contact,
        },
        fullName: `${firstName} ${lastName}`,
        age: await getAge(dob),
        gender,
        bloodGroup,
    })
}

export default profileController
