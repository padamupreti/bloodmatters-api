async function ensureUserIdle(req, res, next) {
    // Check that requesting user is Idle
    const reqUser = req.user
    if (reqUser.status !== "Idle")
        return res.status(400).json({
            success: false,
            message:
                "You are engaged in a blood donation or request in progress.",
        })
    next()
}

export default ensureUserIdle
