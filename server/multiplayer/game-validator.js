// =====================================
// MULTIPLAYER GAME VALIDATOR
// =====================================

const MIN_DIGITS = 4;
const MAX_DIGITS = 9;

function validateGuess(guess, digitCount = 4) {

    if (
        !Number.isInteger(digitCount) ||
        digitCount < MIN_DIGITS ||
        digitCount > MAX_DIGITS
    ) {
        return {
            valid: false,
            message: "Invalid battle digit count."
        };
    }

    const digitPattern = new RegExp(`^[0-9]{${digitCount}}$`);

    if (typeof guess !== "string" || !digitPattern.test(guess)) {
        return {
            valid: false,
            message: `Guess must contain exactly ${digitCount} digits.`
        };
    }

    if (guess[0] === "0") {
        return {
            valid: false,
            message: "Guess cannot start with zero."
        };
    }

    if (new Set(guess).size !== digitCount) {
        return {
            valid: false,
            message: "Guess cannot contain repeated digits."
        };
    }

    return { valid: true };
}

function calculateBullsAndCows(secret, guess) {
    let bulls = 0;
    let cows = 0;

    for (let i = 0; i < guess.length; i++) {
        if (guess[i] === secret[i]) {
            bulls++;
        } else if (secret.includes(guess[i])) {
            cows++;
        }
    }

    return { bulls, cows };
}

module.exports = {
    validateGuess,
    calculateBullsAndCows,
    MIN_DIGITS,
    MAX_DIGITS
};
