import idleHandler from "./handlers/idle.js"
import donerHandler from "./handlers/doner.js"
import requesterHandler from "./handlers/requester.js"

async function activityController(req, res) {
    try {
        const { id: userId, status } = req.user
        let payload
        switch (status) {
            case "Idle":
                payload = await idleHandler(userId, status)
                break
            case "Doner":
                payload = await donerHandler(userId, status)
                break
            case "Requester":
                payload = await requesterHandler(userId, status)
                break
        }
        payload["userId"] = userId
        return res.json(payload)
    } catch (error) {
        console.log(`🟥 Error in /activity route: ${error} 🟥`)
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        })
    }
}

export default activityController
