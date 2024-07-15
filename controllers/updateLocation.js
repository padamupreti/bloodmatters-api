import Location from "../models/Location.js"

async function updateLocation(req, res) {
    const userId = req.user.id
    const { latitude, longitude, address } = req.body

    const [location] = await Location.findOrBuild({ where: { userId } })
    await location.update({ latitude, longitude, address, userId })

    res.json({
        success: true,
        message: "Location updated successfully.",
    })
}

export default updateLocation
