const RegisterSchema = {
    type: "object",
    properties: {
        username: { type: "string", minLength: 4, maxLength: 16 },
        email: { type: "string", format: "email" },
        password: { type: "string" },
        contact: { type: "string" },
        firstName: { type: "string", minLength: 1 },
        lastName: { type: "string", minLength: 1 },
        dob: { type: "string", format: "date" },
        gender: { type: "string", enum: ["Male", "Female", "Other"] },
        bloodGroup: {
            type: "string",
            enum: ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"],
        },
        imageUrl: { type: "string" },
    },
    required: [
        "username",
        "email",
        "password",
        "contact",
        "firstName",
        "lastName",
        "dob",
        "gender",
        "bloodGroup",
    ],
    additionalProperties: false,
}

export default RegisterSchema
