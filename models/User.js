import { Model, DataTypes } from "sequelize"
import { isValidPhoneNumber } from "libphonenumber-js"

import sequelize from "../config/db.js"

class User extends Model {}

User.init(
    {
        username: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                len: [4, 16],
            },
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
            },
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        contact: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isPhoneNumber(value) {
                    if (!isValidPhoneNumber(value))
                        throw new Error(
                            "Validation isPhoneNumber on contact failed",
                        )
                },
            },
        },
        status: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: "Idle",
            validate: {
                isIn: [["Idle", "Requester", "Doner"]],
            },
        },
    },
    { sequelize, tableName: "users" },
)

async function syncUser() {
    try {
        await User.sync()
    } catch (error) {
        console.log(`🟥 Error syncronizing User model with DB: ${error} 🟥`)
    }
}

await syncUser()

export default User
