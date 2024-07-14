import "dotenv/config"
import moment from "moment"
import morgan from "morgan"
import express from "express"
import { Server } from "socket.io"

import { createServer } from "node:http"

import authRouter from "./routes/authRoutes.js"
import tokenRouter from "./routes/tokenRoutes.js"
import createMessage from "./utils/createMessages.js"
import activityRouter from "./routes/activityRoutes.js"
import syntaxIntegrity from "./middleware/jsonSyntaxIntegrity.js"

const app = express()

app.use(express.json())
app.use(syntaxIntegrity)

morgan.token("tzdate", (req, res) => moment().format("YYYY-MM-DD hh:mm:ss a"))
app.use(morgan("[:tzdate] :method :url :status"))

app.get("/", async (req, res) => {
    res.json({
        success: true,
        message: "Hello, World! The BloodMatters API is alive.",
    })
})

app.use("/auth", authRouter)
app.use("/tokens", tokenRouter)
app.use(activityRouter)

const server = createServer(app)
const io = new Server(server)

const clients = {}

io.on("connection", (socket) => {
    // upon connection of a client
    console.log("socket.io: a user connected")

    // register client socket with userId key
    socket.on("openchat", (sourceId) => {
        clients[sourceId] = socket
    })

    socket.on("message", (payload) => {
        // upon emission of event by client with a payload
        console.log("socket.io: message ::")

        createMessage(payload)

        const targetClient = clients[payload.targetId]
        if (targetClient) targetClient.emit("message", payload)
        // io.emit("message", payload) // broadcast to all the clients
    })

    socket.on("disconnect", () => console.log("socket.io: a user disconnected")) // upon disconnection of client
})

const port = process.env.PORT || 3000
server.listen(port, () => {
    console.log(`BloodMatters API running on http://localhost:${port} ✅`)
})
