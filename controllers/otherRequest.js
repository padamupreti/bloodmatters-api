import Activity from "../models/Activity.js"
import ActivityInfo from "../models/ActivityInfo.js"

async function requestController(req, res) {
    const {
        location,
        firstName,
        lastName,
        dob,
        gender,
        bloodGroup,
        userIdDoner,
    } = req.body
    const reqUser = req.user

    // TODO make sure requested blood group is compatible with doner (userIdDoner)'s bloodgroup

    const { id: requestInfoId } = await ActivityInfo.create({
        selfActivity: false,
        userId: reqUser.id,
        firstName,
        lastName,
        dob,
        gender,
        bloodGroup,
    })

    // Optionally accept selected doner's userId (if targeted request)
    let donateInfoId = null
    if (userIdDoner) {
        let { id: activityInfoId } = await ActivityInfo.findOne({
            attributes: ["id"],
            where: { userId: userIdDoner, selfActivity: true },
        })
        donateInfoId = activityInfoId
    }
    await Activity.create({
        location,
        requestInfoId,
        donateInfoId,
    })

    // Update status of requesting user
    reqUser.status = "Requester"
    await reqUser.save()

    res.json({
        success: true,
        message: "Request created successfully.",
    })
}

export default requestController
