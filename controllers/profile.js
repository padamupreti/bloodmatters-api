import User from "../models/User.js"
import profileBuilder from "../utils/profileBuilder.js"

async function profileController(req, res) {
    const userId = req.params.id
    const user = await User.findOne({ where: { id: userId } })
    if (user === null)
        return res.status(400).json({
            success: false,
            message: `User with id of ${id} not found.`,
        })
    res.json(await profileBuilder(user))
}

async function selfProfileController(req, res) {
    res.json(await profileBuilder(req.user))
}

export { profileController, selfProfileController }
