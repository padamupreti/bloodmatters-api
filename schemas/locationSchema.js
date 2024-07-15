const LocationSchema = {
    type: "object",
    properties: {
        latitude: { type: "number" },
        longitude: { type: "number" },
        address: { type: "string" },
    },
    required: ["latitude", "longitude", "address"],
    additionalProperties: false,
}

export default LocationSchema
