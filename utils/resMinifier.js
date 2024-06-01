import User from "../models/User.js"
import { getAge } from "../validators/dobValidation.js"

async function minActivityInfo(activityInfo) {
    if (activityInfo === null) return null
    const {
        id: activityInfoId,
        selfActivity,
        firstName,
        lastName,
        dob,
        gender,
        bloodGroup,
        userId,
    } = activityInfo
    const { username } = await User.findOne({
        attributes: ["username"],
        where: {
            id: userId,
        },
    })
    return {
        id: activityInfoId,
        selfActivity,
        user: { id: userId, username },
        fullName: `${firstName} ${lastName}`,
        age: await getAge(dob),
        gender,
        bloodGroup,
    }
}

export default minActivityInfo
