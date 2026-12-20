// =====================================
// MULTIPLAYER GAME ENGINE
// =====================================

const generateSecretNumber = require("../utils/generate-secret-number");

const {
    validateGuess,
    calculateBullsAndCows,
    MIN_DIGITS,
    MAX_DIGITS
} = require("./game-validator");

const BASE_MAX_ATTEMPTS = 10;
const TURN_DURATION = 45 * 1000;
const POINTS_PER_GUESS = 1;
const CORRECT_GUESS_BONUS = 20;

function getMaxAttempts(digitCount) {
    return BASE_MAX_ATTEMPTS + (digitCount - MIN_DIGITS) * 5;
}

function getOverallDuration(digitCount) {
    return (digitCount + 1) * 60 * 1000;
}

function getWinnerByScore(game) {
    const players = [...game.players.values()];

    if (players[0].score > players[1].score) {
        return players[0].id;
    }

    if (players[1].score > players[0].score) {
        return players[1].id;
    }

    return null;
}

function createGame(players, digitCount = 4, timerMode = "turn") {
    if (!Array.isArray(players) || players.length !== 2) {
        throw new Error("A multiplayer game requires exactly 2 players.");
    }

    if (
        !Number.isInteger(digitCount) ||
        digitCount < MIN_DIGITS ||
        digitCount > MAX_DIGITS
    ) {
        throw new Error("Battle must contain between 4 and 9 digits.");
    }

    if (!["turn", "overall"].includes(timerMode)) {
        throw new Error("Invalid battle timer mode.");
    }

    const now = Date.now();
    const secret = generateSecretNumber(digitCount);
    const maxAttempts = getMaxAttempts(digitCount);

    const playerStates = new Map();

    players.forEach(player => {
        playerStates.set(player.id, {
            id: player.id,
            name: player.name,
            attempts: 0,
            guesses: [],
            score: 0,
            finished: false,
            turnDeadline: timerMode === "turn"
                ? now + TURN_DURATION
                : null
        });
    });

    return {
        status: "playing",
        secret,
        digitCount,
        maxAttempts,
        timerMode,
        turnDuration: TURN_DURATION,
        overallDuration: timerMode === "overall"
            ? getOverallDuration(digitCount)
            : null,
        startedAt: now,
        deadline: timerMode === "overall"
            ? now + getOverallDuration(digitCount)
            : null,
        players: playerStates,
        winner: null,
        createdAt: now
    };
}

function submitGuess(game, playerId, guess) {
    if (!game || game.status !== "playing") {
        return {
            success: false,
            message: "This game is not currently active."
        };
    }

    const player = game.players.get(playerId);

    if (!player) {
        return {
            success: false,
            message: "Player not found in this game."
        };
    }

    if (player.finished) {
        return {
            success: false,
            message: "You have already finished your game."
        };
    }

    const now = Date.now();

    if (
        game.timerMode === "overall" &&
        now >= game.deadline
    ) {
        return {
            success: false,
            message: "The match timer has expired."
        };
    }

    if (
        game.timerMode === "turn" &&
        now >= player.turnDeadline
    ) {
        return {
            success: false,
            message: "Your turn timer has expired."
        };
    }

    const validation = validateGuess(guess, game.digitCount);

    if (!validation.valid) {
        return {
            success: false,
            message: validation.message
        };
    }

    player.attempts++;

    const result = calculateBullsAndCows(game.secret, guess);
    const isCorrect = result.bulls === game.digitCount;

    player.score += POINTS_PER_GUESS;

    if (isCorrect) {
        player.score += CORRECT_GUESS_BONUS;
        player.finished = true;
        game.status = "finished";
        game.winner = playerId;
    } else if (player.attempts >= game.maxAttempts) {
        player.finished = true;
    }

    if (
        game.timerMode === "turn" &&
        !player.finished &&
        game.status === "playing"
    ) {
        player.turnDeadline = now + TURN_DURATION;
    }

    const bothPlayersFinished = [...game.players.values()]
        .every(currentPlayer => currentPlayer.finished);

    if (bothPlayersFinished && game.status === "playing") {
        if (game.timerMode === "overall") {
            game.winner = getWinnerByScore(game);
            game.status = game.winner ? "finished" : "draw";
        } else {
            game.status = "draw";
        }
    }

    return {
        success: true,
        result: {
            ...result,
            guess,
            attempt: player.attempts
        },
        playerFinished: player.finished,
        gameStatus: game.status,
        winner: game.winner,
        score: player.score,
        attemptsRemaining: game.maxAttempts - player.attempts,
        turnDeadline: player.turnDeadline,
        scores: [...game.players.values()].map(currentPlayer => ({
            id: currentPlayer.id,
            score: currentPlayer.score
        }))
    };
}

function finishOverallTimer(game) {
    if (!game || game.status !== "playing") return null;

    game.winner = getWinnerByScore(game);
    game.status = game.winner ? "finished" : "draw";

    return {
        status: game.status,
        winner: game.winner,
        scores: [...game.players.values()].map(player => ({
            id: player.id,
            score: player.score
        }))
    };
}

function expireTurn(game, playerId) {
    if (!game || game.status !== "playing") return null;

    const player = game.players.get(playerId);

    if (!player || player.finished) return null;

    const opponent = [...game.players.values()]
        .find(currentPlayer => currentPlayer.id !== playerId);

    player.finished = true;
    game.status = "forfeit";
    game.winner = opponent ? opponent.id : null;

    return {
        status: game.status,
        winner: game.winner,
        expiredPlayer: playerId
    };
}

module.exports = {
    createGame,
    submitGuess,
    finishOverallTimer,
    expireTurn,
    getMaxAttempts,
    getOverallDuration,
    MAX_ATTEMPTS: BASE_MAX_ATTEMPTS,
    TURN_DURATION
};
