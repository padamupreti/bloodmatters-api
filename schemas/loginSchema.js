const LoginSchema = {
    type: "object",
    properties: {
        username: { type: "string", minLength: 4, maxLength: 16 },
        password: { type: "string" },
    },
    required: ["username", "password"],
    additionalProperties: false,
}

export default LoginSchema
