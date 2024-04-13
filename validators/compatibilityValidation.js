// Blood compatibility test from requester's perspective against
// potential doner's blood type
function bloodCompatible(requesterType, donerType) {
    switch (requesterType) {
        case "A+":
            return ["A+", "A-", "O+", "O-"].includes(donerType)
        case "O+":
            return ["O+", "O-"].includes(donerType)
        case "B+":
            return ["B+", "B-", "O+", "O-"].includes(donerType)
        case "AB+":
            return true
        case "A-":
            return ["A-", "O-"].includes(donerType)
        case "O-":
            return donerType == "O-"
        case "B-":
            return ["B -", "O-"].includes(donerType)
        case "AB-":
            return ["A-", "O-", "B-", "AB-"].includes(donerType)
        default:
            return false
    }
}

export default bloodCompatible
