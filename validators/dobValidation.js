async function validateDOB(dob) {
    const prev = new Date(dob)
    const diffSeconds = (Date.now() - prev) / 1000
    const age = Math.floor(diffSeconds / 31536000)
    return age > 17 && age < 61
}

export default validateDOB
