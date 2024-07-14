import Message from "../models/Message.js"

async function createMessage(payload) {
    await Message.create(payload)
}

export default createMessage
