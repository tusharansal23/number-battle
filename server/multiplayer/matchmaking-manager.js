const waitingPlayers = new Map();

function addPlayer(player) {
    if (waitingPlayers.has(player.id)) {
        return {
            success: false,
            message: "You are already waiting for an opponent."
        };
    }

    const opponent = [...waitingPlayers.values()].find(
        waitingPlayer =>
            waitingPlayer.timerMode === player.timerMode &&
            waitingPlayer.digitCount === player.digitCount
    );

    if (!opponent) {
        waitingPlayers.set(player.id, player);

        return {
            success: true,
            matched: false
        };
    }

    waitingPlayers.delete(opponent.id);

    return {
        success: true,
        matched: true,
        players: [opponent, player]
    };
}

function removePlayer(playerId) {
    return waitingPlayers.delete(playerId);
}

function isWaiting(playerId) {
    return waitingPlayers.has(playerId);
}

module.exports = {
    addPlayer,
    removePlayer,
    isWaiting
};
