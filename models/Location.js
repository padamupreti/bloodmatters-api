import { Model, DataTypes } from "sequelize"

import User from "./User.js"
import sequelize from "../config/db.js"

class Location extends Model {}

Location.init(
    {
        latitude: {
            type: DataTypes.DOUBLE,
            allowNull: false,
        },
        longitude: {
            type: DataTypes.DOUBLE,
            allowNull: false,
        },
        address: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    { sequelize, tableName: "locations" },
)

async function syncLocation() {
    try {
        await Location.sync()
    } catch (error) {
        console.log(`🟥 Error syncronizing Location model with DB: ${error} 🟥`)
    }
}

User.hasOne(Location, {
    onDelete: "CASCADE",
    foreignKey: "userId",
})
Location.belongsTo(User, {
    foreignKey: "userId",
})

await syncLocation()

export default Location
