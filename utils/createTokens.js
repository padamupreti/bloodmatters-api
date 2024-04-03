import path from "path"
import jwt from "jsonwebtoken"
import { readFileSync } from "fs"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const parent = path.dirname(__dirname)

const privateKey = readFileSync(path.join(parent, "rsa_4096.pem"), "utf8")

async function createAccessToken(userId) {
    const payload = { sub: userId }
    const expiresIn = `${process.env.ACCESS_TOKEN_EXPIRE_MINUTES}m`
    const accessToken = jwt.sign(payload, privateKey, {
        algorithm: "RS256",
        expiresIn,
    })

    return accessToken
}

async function createRefreshToken(userId) {
    const payload = { sub: userId, type: "refresh" }
    const expiresIn = `${process.env.REFRESH_TOKEN_EXPIRE_DAYS}d`
    const refreshToken = jwt.sign(payload, privateKey, {
        algorithm: "RS256",
        expiresIn,
    })

    return refreshToken
}

async function rotateRefreshToken(payload) {
    const { sub, type, exp } = payload
    // Date.now() gives milliseconds while exp is in seconds on token
    // expiry for rotated token is same as original while only iat is changed
    const offset = exp - Math.round(Date.now() / 1000)
    const rotatedToken = jwt.sign({ sub, type }, privateKey, {
        algorithm: "RS256",
        expiresIn: offset,
    })

    return rotatedToken
}

export { createAccessToken, createRefreshToken, rotateRefreshToken }
