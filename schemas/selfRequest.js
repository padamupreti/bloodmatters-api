const SelfRequestSchema = {
    type: "object",
    properties: {
        location: { type: "string" },
        userIdDoner: { type: "integer" },
    },
    required: ["location"],
    additionalProperties: false,
}

export default SelfRequestSchema
