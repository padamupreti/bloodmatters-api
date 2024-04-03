import path from "path"
import jwt from "jsonwebtoken"
import { readFileSync } from "fs"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const parent = path.dirname(__dirname)

const publicKey = readFileSync(path.join(parent, "rsa_4096.pub.pem"), "utf-8")

async function verifyToken(token) {
    try {
        const payload = jwt.verify(token, publicKey, {
            algorithms: ["RS256"],
        })
        return payload
    } catch (error) {
        return null
    }
}

export default verifyToken
