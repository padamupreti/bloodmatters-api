import "dotenv/config"
import express from "express"

import authRouter from "./routes/authRoutes.js"
import tokenRouter from "./routes/tokenRoutes.js"
import activityRouter from "./routes/activityRoutes.js"
import syntaxIntegrity from "./middleware/jsonSyntaxIntegrity.js"

const app = express()

app.use(express.json())
app.use(syntaxIntegrity)

app.get("/", async (req, res) => {
    res.json({
        success: true,
        message: "Hello, World! The BloodMatters API is alive.",
    })
})

app.use("/auth", authRouter)
app.use("/tokens", tokenRouter)
app.use(activityRouter)

const port = process.env.PORT || 3000
app.listen(port, () => {
    console.log(`BloodMatters API running on http://localhost:${port} ✅`)
})
