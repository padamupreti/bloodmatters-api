async function getAge(dob) {
    const prev = new Date(dob)
    const diffSeconds = (Date.now() - prev) / 1000
    return Math.floor(diffSeconds / 31536000)
}

async function validateDOB(dob) {
    const age = await getAge(dob)
    return age > 17 && age < 61
}

export { getAge, validateDOB }
