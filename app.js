import "dotenv/config"
import express from "express"

const app = express()

app.get("/", (req, res) => {
    res.json({ message: "Hello, World! The BloodMatters API is alive." })
})

const port = process.env.PORT || 3000
app.listen(port, () => {
    console.log(`BloodMatters API running on http://localhost:${port} ✅`)
})
