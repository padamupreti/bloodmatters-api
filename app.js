import "dotenv/config"
import express from "express"

import authRouter from "./routes/authRoutes.js"

const app = express()

app.use(express.json())

app.get("/", async (req, res) => {
    res.json({
        success: true,
        message: "Hello, World! The BloodMatters API is alive.",
    })
})

app.use("/auth", authRouter)

const port = process.env.PORT || 3000
app.listen(port, () => {
    console.log(`BloodMatters API running on http://localhost:${port} ✅`)
})
