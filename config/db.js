import { Sequelize } from "sequelize"

const sequelize = new Sequelize(process.env.DB_URI, {
    logging: false,
})

async function authenticateDB() {
    try {
        await sequelize.authenticate()
        console.log("Connection to DB established successfully ✅")
    } catch (error) {
        console.log(`🟥 Error connecting to the DB: ${error} 🟥`)
    }
}

authenticateDB()

export default sequelize
