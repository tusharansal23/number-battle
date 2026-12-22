const VALID_DIFFICULTIES = ["easy", "normal", "hard"];

function validateGameRecord(data) {
    const errors = [];

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return ["Invalid game record."];
    }

    if (!["win", "loss"].includes(data.result)) {
        errors.push("Invalid game result.");
    }

    if (
        !Number.isInteger(data.score) ||
        data.score < 0 ||
        data.score > 1000000
    ) {
        errors.push("Invalid score.");
    }

    if (
        !Number.isInteger(data.durationSeconds) ||
        data.durationSeconds < 0 ||
        data.durationSeconds > 86400
    ) {
        errors.push("Invalid game duration.");
    }

    if (!VALID_DIFFICULTIES.includes(data.difficulty)) {
        errors.push("Invalid difficulty.");
    }

    if (!Number.isInteger(data.attempts) || data.attempts < 0) {
        errors.push("Invalid attempts.");
    }

    if (
        !Number.isInteger(data.maxAttempts) ||
        data.maxAttempts < 1 ||
        data.attempts > data.maxAttempts
    ) {
        errors.push("Invalid maximum attempts.");
    }

    if (typeof data.dailyChallenge !== "boolean") {
        errors.push("Invalid daily challenge value.");
    }

    if (data.result === "loss" && data.score !== 0) {
        errors.push("A loss must have zero points.");
    }

    return errors;
}

module.exports = {
    validateGameRecord
};
