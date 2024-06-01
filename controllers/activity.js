import idleHandler from "./handlers/idle.js"
import donerHandler from "./handlers/doner.js"
import requesterHandler from "./handlers/requester.js"

async function activityController(req, res) {
    try {
        const { id: userId, status } = req.user
        switch (status) {
            case "Idle":
                return res.json(await idleHandler(userId, status))
            case "Doner":
                return res.json(await donerHandler(userId, status))
            case "Requester":
                return res.json(await requesterHandler(userId, status))
        }
    } catch (error) {
        console.log(`🟥 Error in /activity route: ${error} 🟥`)
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        })
    }
}

export default activityController
