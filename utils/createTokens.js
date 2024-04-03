import path from "path"
import jwt from "jsonwebtoken"
import { readFileSync } from "fs"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const parent = path.dirname(__dirname)

const privateKey = readFileSync(path.join(parent, "rsa_4096.pem"), "utf8")

async function createAccessToken(user) {
    const payload = { sub: user.id }
    const expiresIn = `${process.env.ACCESS_TOKEN_EXPIRE_MINUTES}m`
    const accessToken = jwt.sign(payload, privateKey, {
        algorithm: "RS256",
        expiresIn,
    })

    return accessToken
}

async function createRefreshToken(user) {
    const payload = { sub: user.id, type: "refresh" }
    const expiresIn = `${process.env.REFRESH_TOKEN_EXPIRE_DAYS}d`
    const refreshToken = jwt.sign(payload, privateKey, {
        algorithm: "RS256",
        expiresIn,
    })

    return refreshToken
}

export { createAccessToken, createRefreshToken }
