import { Router } from "express"

import User from "../models/User.js"
import ActivityInfo from "../models/ActivityInfo.js"
import authMiddleware from "../middleware/authMiddleware.js"

const activityRouter = Router()

activityRouter.use(authMiddleware)

activityRouter.get("/checklogin", async (req, res) => {
    res.json({
        success: true,
        message: `You are logged in as ${req.user.username}!`,
    })
})

activityRouter.get("/users", async (req, res) => {
    const response = []
    const users = await User.findAll({
        attributes: ["id", "username", "status"],
        order: [["status"]],
    })
    for (let user of users) {
        const { username, status } = user
        const { firstName, lastName, gender, bloodGroup } =
            await ActivityInfo.findOne({
                where: { userId: user.id, selfActivity: true },
                attributes: ["firstName", "lastName", "gender", "bloodGroup"],
            })
        response.push({
            fullName: `${firstName} ${lastName}`,
            username,
            bloodGroup,
            gender,
            status,
        })
    }
    res.json({
        success: true,
        users: response,
    })
})

export default activityRouter
