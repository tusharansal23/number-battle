const gameEngine = require("./game-engine");

const activeGames = new Map();
const gameIntervals = new Map();

const TIMER_UPDATE_INTERVAL = 1000;

function getTimerData(game) {
    const now = Date.now();

    return {
        timerMode: game.timerMode,
        overallRemainingMs: game.deadline
            ? Math.max(0, game.deadline - now)
            : null,
        players: [...game.players.values()].map(player => ({
            id: player.id,
            name: player.name,
            remainingMs: player.turnDeadline
                ? Math.max(0, player.turnDeadline - now)
                : null,
            finished: player.finished,
            score: player.score
        }))
    };
}

function startGame(roomCode, players, digitCount = 4, timerMode = "turn", io) {
    if (activeGames.has(roomCode)) {
        return {
            success: false,
            message: "A game is already active in this room."
        };
    }

    const game = gameEngine.createGame(players, digitCount, timerMode);

    activeGames.set(roomCode, game);

    const interval = setInterval(() => {
        const currentGame = getGame(roomCode);

        if (!currentGame || currentGame.status !== "playing") {
            clearGameInterval(roomCode);
            return;
        }

        const now = Date.now();

        if (currentGame.timerMode === "turn") {
            const expiredPlayer = [...currentGame.players.values()].find(
                player =>
                    !player.finished &&
                    player.turnDeadline &&
                    now >= player.turnDeadline
            );

            if (expiredPlayer) {
                const result = gameEngine.expireTurn(
                    currentGame,
                    expiredPlayer.id
                );

                if (result && io) {
                    io.to(roomCode).emit("gameOver", {
                        ...result,
                        winnerId: result.winner,
                        reason: "Your opponent ran out of turn time.",
                        scores: getTimerData(currentGame).players
                    });
                }

                removeGame(roomCode);
                return;
            }
        }

        if (
            currentGame.timerMode === "overall" &&
            now >= currentGame.deadline
        ) {
            const result = gameEngine.finishOverallTimer(currentGame);

            if (result && io) {
                io.to(roomCode).emit("gameOver", {
                    ...result,
                    winnerId: result.winner,
                    reason: "Time is up. The winner is decided by points.",
                    scores: result.scores
                });
            }

            removeGame(roomCode);
            return;
        }

        if (io) {
            io.to(roomCode).emit(
                "timerUpdate",
                getTimerData(currentGame)
            );
        }
    }, TIMER_UPDATE_INTERVAL);

    gameIntervals.set(roomCode, interval);

    return {
        success: true,
        game
    };
}

function clearGameInterval(roomCode) {
    const interval = gameIntervals.get(roomCode);

    if (interval) {
        clearInterval(interval);
        gameIntervals.delete(roomCode);
    }
}

function getGame(roomCode) {
    return activeGames.get(roomCode) || null;
}

function submitPlayerGuess(roomCode, playerId, guess) {
    const game = getGame(roomCode);

    if (!game) {
        return {
            success: false,
            message: "No active game found in this room."
        };
    }

    const now = Date.now();

    if (
        game.timerMode === "turn" &&
        [...game.players.values()].some(
            player =>
                player.id === playerId &&
                !player.finished &&
                now >= player.turnDeadline
        )
    ) {
        return {
            success: false,
            message: "Your turn timer has expired."
        };
    }

    if (
        game.timerMode === "overall" &&
        now >= game.deadline
    ) {
        return {
            success: false,
            message: "The match timer has expired."
        };
    }

    return gameEngine.submitGuess(game, playerId, guess);
}

function removeGame(roomCode) {
    clearGameInterval(roomCode);
    return activeGames.delete(roomCode);
}

module.exports = {
    startGame,
    getGame,
    submitPlayerGuess,
    getTimerData,
    removeGame
};
