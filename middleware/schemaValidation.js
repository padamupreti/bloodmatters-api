import Ajv from "ajv"
import addFormats from "ajv-formats"

const ajv = new Ajv()
addFormats(ajv)

function validate(schema) {
    const validationFunc = ajv.compile(schema)
    return async (req, res, next) => {
        if (!validationFunc(req.body))
            return res
                .status(400)
                .json({ success: false, errors: validationFunc.errors })
        next()
    }
}

export default validate
