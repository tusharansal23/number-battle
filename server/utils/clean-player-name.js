function cleanPlayerName(name) {
    if (typeof name !== "string") {
        return "Player";
    }

    const cleaned = name.trim().replace(/[<>]/g, "").slice(0, 20);

    return cleaned || "Player";
}

module.exports = cleanPlayerName;
