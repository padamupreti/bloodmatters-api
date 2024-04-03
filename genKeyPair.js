import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import { generateKeyPairSync } from "crypto"

function genKeyPair() {
    const __filename = fileURLToPath(import.meta.url)
    const __dirname = path.dirname(__filename)

    const privatePath = path.join(__dirname, "rsa_4096.pem")
    const publicPath = path.join(__dirname, "rsa_4096.pub.pem")
    if (fs.existsSync(privatePath) && fs.existsSync(publicPath)) return

    const { privateKey, publicKey } = generateKeyPairSync("rsa", {
        modulusLength: 4096,
        publicKeyEncoding: {
            type: "spki",
            format: "pem",
        },
        privateKeyEncoding: {
            type: "pkcs8",
            format: "pem",
        },
    })

    fs.writeFileSync(privatePath, privateKey)
    fs.writeFileSync(publicPath, publicKey)
}

genKeyPair()
