import Validator from "password-validator"

async function validatePassword(password) {
    const validator = new Validator()

    // password must have 8-20 characters, include uppercase and lowercase,
    // have at least 2 digits, and not have spaces
    validator
        .is()
        .min(8)
        .is()
        .max(20)
        .has()
        .uppercase()
        .has()
        .lowercase()
        .has()
        .digits(2)
        .has()
        .not()
        .spaces()

    return validator.validate(password, { details: true })
}

export default validatePassword
