import { Model, DataTypes } from "sequelize"
import sequelize from "../config/db.js"

class User extends Model {}

User.init(
    {
        username: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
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

syncUser()

export default User
