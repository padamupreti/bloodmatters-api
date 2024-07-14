import { Model, DataTypes } from "sequelize"

import User from "./User.js"
import sequelize from "../config/db.js"

class Message extends Model {}

Message.init(
    {
        content: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
    },
    { sequelize, tableName: "messages" },
)

async function syncMessage() {
    try {
        await Message.sync()
    } catch (error) {
        console.log(`🟥 Error syncronizing Message model with DB: ${error} 🟥`)
    }
}

User.hasMany(Message, {
    onDelete: "CASCADE",
    as: "source",
    foreignKey: "sourceId",
})
User.hasMany(Message, {
    onDelete: "CASCADE",
    as: "target",
    foreignKey: "targetId",
})
Message.belongsTo(User, {
    as: "source",
    foreignKey: "sourceId",
})
Message.belongsTo(User, { as: "target", foreignKey: "targetId" })

await syncMessage()

export default Message
