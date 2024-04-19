import Activity from "../models/Activity.js"
import ActivityInfo from "../models/ActivityInfo.js"

async function selfRequestController(req, res) {
    // Check that requesting user is Idle
    const user = req.user
    if (user.status !== "Idle")
        return res.status(400).json({
            success: false,
            message: "You already have a blood request in progress",
        })

    const { location, userIdDoner } = req.body

    const { id: requestInfoId } = await ActivityInfo.findOne({
        attributes: ["id"],
        where: { userId: user.id, selfActivity: true },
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
    const { id, status } = await Activity.create({
        location,
        requestInfoId,
        donateInfoId,
    })

    // Update status of requesting user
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
}

export default selfRequestController
