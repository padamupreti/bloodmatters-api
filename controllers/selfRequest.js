import Activity from "../models/Activity.js"
import ActivityInfo from "../models/ActivityInfo.js"

async function selfRequestController(req, res) {
    const { location, userIdDoner } = req.body
    const reqUser = req.user

    const { id: requestInfoId } = await ActivityInfo.findOne({
        attributes: ["id"],
        where: { userId: reqUser.id, selfActivity: true },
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

export default selfRequestController
