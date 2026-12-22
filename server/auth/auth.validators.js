function validateRegistration(username, email, password) {
    const errors = [];

    if (!username || username.trim().length < 3 || username.trim().length > 30) {
        errors.push("Username must be between 3 and 30 characters.");
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username || "")) {
        errors.push("Username can contain only letters, numbers and underscores.");
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push("Please enter a valid email address.");
    }

    if (!password || password.length < 8) {
        errors.push("Password must contain at least 8 characters.");
    }

    return errors;
}

function validateLogin(email, password) {
    const errors = [];

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push("Please enter a valid email address.");
    }

    if (!password) {
        errors.push("Password is required.");
    }

    return errors;
}

module.exports = {
    validateRegistration,
    validateLogin
};
