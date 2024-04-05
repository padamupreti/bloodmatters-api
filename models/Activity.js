import { Model, DataTypes } from "sequelize"

import sequelize from "../config/db.js"
import ActivityInfo from "./ActivityInfo.js"

class Activity extends Model {}

Activity.init(
    {
        location: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        status: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: "Pending",
            validate: {
                isIn: [
                    ["Pending", "Accepted", "Completed", "Denied", "Cancelled"],
                ],
            },
        },
    },
    { sequelize, tableName: "activities" },
)

async function syncActivity() {
    try {
        await Activity.sync()
    } catch (error) {
        console.log(`🟥 Error syncronizing Activity model with DB: ${error} 🟥`)
    }
}

ActivityInfo.hasMany(Activity, {
    onDelete: "SET NULL",
    as: "requester",
    foreignKey: "requestInfoId",
})
ActivityInfo.hasMany(Activity, {
    onDelete: "SET NULL",
    as: "doner",
    foreignKey: "donateInfoId",
})
Activity.belongsTo(ActivityInfo, {
    as: "requester",
    foreignKey: "requestInfoId",
})
Activity.belongsTo(ActivityInfo, { as: "doner", foreignKey: "donateInfoId" })

await syncActivity()

export default Activity
