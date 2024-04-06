async function syntaxIntegrity(error, req, res, next) {
    if (error instanceof SyntaxError && error.status === 400 && "body" in error)
        return res.status(400).json({ success: false, message: error.message })
    next()
}

export default syntaxIntegrity
