import path from "path"
import jwt from "jsonwebtoken"
import { readFileSync } from "fs"
import { fileURLToPath } from "url"

import RefreshToken from "../models/RefreshToken.js"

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
    const nowSeconds = Math.round(Date.now() / 1000)
    const exp = nowSeconds + 86400 * process.env.REFRESH_TOKEN_EXPIRE_DAYS
    const payload = { sub: userId, version: 1, exp }
    const refreshToken = jwt.sign(payload, privateKey, {
        algorithm: "RS256",
        mutatePayload: false,
    })

    await RefreshToken.create({
        version: 1,
        expiryTime: exp * 1000,
        UserId: userId,
    })

    return refreshToken
}

async function rotateRefreshToken(payload) {
    const { exp, sub, version } = payload

    const refreshToken = await RefreshToken.findOne({
        where: { expiryTime: exp * 1000, UserId: sub },
    })
    if (refreshToken === null) return null
    else if (refreshToken.version !== version) {
        await refreshToken.destroy()
        return null
    }

    refreshToken.version = version + 1
    await refreshToken.save()

    const rotatedToken = jwt.sign(
        { sub, version: version + 1, exp },
        privateKey,
        {
            algorithm: "RS256",
            mutatePayload: false,
        },
    )
    return rotatedToken
}

export { createAccessToken, createRefreshToken, rotateRefreshToken }
