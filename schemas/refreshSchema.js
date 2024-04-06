const RefreshSchema = {
    type: "object",
    properties: {
        refreshToken: { type: "string" },
    },
    required: ["refreshToken"],
    additionalProperties: false,
}

export default RefreshSchema
