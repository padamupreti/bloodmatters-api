import { Model, DataTypes } from "sequelize"

import User from "./User.js"
import sequelize from "../config/db.js"

class RefreshToken extends Model {}

RefreshToken.init(
    {
        version: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        expiryTime: {
            type: DataTypes.DATE,
            allowNull: false,
        },
    },
    { sequelize, tableName: "refresh_tokens" },
)

async function syncRefreshToken() {
    try {
        await RefreshToken.sync()
    } catch (error) {
        console.log(
            `🟥 Error syncronizing RefreshToken model with DB: ${error} 🟥`,
        )
    }
}

User.hasMany(RefreshToken, {
    onDelete: "CASCADE",
    foreignKey: "userId",
})
RefreshToken.belongsTo(User, { foreignKey: "userId" })

await syncRefreshToken()

export default RefreshToken
