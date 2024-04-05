import { Model, DataTypes } from "sequelize"

import User from "./User.js"
import sequelize from "../config/db.js"

class ActivityInfo extends Model {}

ActivityInfo.init(
    {
        selfActivity: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
        },
        firstName: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                notEmpty: true,
            },
        },
        lastName: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                notEmpty: true,
            },
        },
        dob: {
            type: DataTypes.DATEONLY,
            allowNull: false,
            validate: {
                isDate: true,
            },
        },
        gender: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                isIn: [["Male", "Female", "Other"]],
            },
        },
        bloodGroup: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                isIn: [["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]],
            },
        },
        imageUrl: DataTypes.STRING,
    },
    { sequelize, tableName: "activity_infos" },
)

async function syncActivityInfo() {
    try {
        await ActivityInfo.sync()
    } catch (error) {
        console.log(
            `🟥 Error syncronizing ActivityInfo model with DB: ${error} 🟥`,
        )
    }
}

User.hasMany(ActivityInfo, {
    onDelete: "SET NULL",
    foreignKey: "userId",
})
ActivityInfo.belongsTo(User, { foreignKey: "userId" })

await syncActivityInfo()

export default ActivityInfo
