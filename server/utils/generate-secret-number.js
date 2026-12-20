const crypto = require("crypto");

function generateSecretNumber(digitCount = 4) {

    if (!Number.isInteger(digitCount) || digitCount < 4 || digitCount > 9) {
        throw new Error("Secret number must contain between 4 and 9 digits.");
    }

    const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

    // Select the first digit without allowing zero.
    const firstDigit = String(crypto.randomInt(1, 10));

    const remainingDigits = digits.filter(digit => digit !== firstDigit);

    const secret = [firstDigit];

    while (secret.length < digitCount) {
        const randomIndex = crypto.randomInt(remainingDigits.length);
        secret.push(remainingDigits.splice(randomIndex, 1)[0]);
    }

    return secret.join("");
}

module.exports = generateSecretNumber;
