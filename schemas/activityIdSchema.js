const activityIdSchema = {
    type: "object",
    properties: {
        activityId: { type: "integer" },
    },
    required: ["activityId"],
    additionalProperties: false,
}

export default activityIdSchema
