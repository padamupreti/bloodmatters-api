const RequestSchema = {
    type: "object",
    properties: {
        location: { type: "string" },
        firstName: { type: "string", minLength: 1 },
        lastName: { type: "string", minLength: 1 },
        dob: { type: "string", format: "date" },
        gender: { type: "string", enum: ["Male", "Female", "Other"] },
        bloodGroup: {
            type: "string",
            enum: ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"],
        },
        userIdDoner: { type: "integer" },
        imageUrl: { type: "string" },
    },
    required: [
        "location",
        "firstName",
        "lastName",
        "dob",
        "gender",
        "bloodGroup",
    ],
    additionalProperties: false,
}

export default RequestSchema
