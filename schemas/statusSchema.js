const statusSchema = {
    type: "object",
    properties: {
        status: { type: "string", enum: ["Idle", "Requester", "Doner"] },
    },
    required: ["status"],
    additionalProperties: false,
}

export default statusSchema
