import Ajv from "ajv"
import addFormats from "ajv-formats"

const ajv = new Ajv()
addFormats(ajv)

function validate(schema) {
    const validationFunc = ajv.compile(schema)
    return async (req, res, next) => {
        if (!validationFunc(req.body)) {
            const errors = validationFunc.errors
            console.log("Error validating schema: ")
            console.log(errors)
            return res.status(400).json({
                success: false,
                message: errors[0].message,
            })
        }
        next()
    }
}

export default validate
