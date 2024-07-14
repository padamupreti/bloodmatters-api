import { Op } from "sequelize"
import Message from "../models/Message.js"

async function messagesController(req, res) {
    const selfId = req.user.id
    const userId = parseInt(req.params.userId)
    const messages = await Message.findAll({
        where: {
            [Op.or]: [
                { sourceId: selfId, targetId: userId },
                { sourceId: userId, targetId: selfId },
            ],
        },
        order: [["createdAt"]],
    })
    res.json({ success: true, messages })
}

export default messagesController
