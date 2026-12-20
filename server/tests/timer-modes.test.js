const assert = require("assert");

const {
    createGame,
    submitGuess,
    finishOverallTimer,
    expireTurn,
    getOverallDuration,
    TURN_DURATION
} = require("../multiplayer/game-engine");

const players = [
    { id: "player1", name: "Player 1" },
    { id: "player2", name: "Player 2" }
];

function getIncorrectGuess(secret) {
    for (let number = 1234; number <= 9876; number++) {
        const guess = String(number);

        if (
            guess.length === secret.length &&
            new Set(guess).size === guess.length &&
            guess[0] !== "0" &&
            guess !== secret
        ) {
            return guess;
        }
    }

    throw new Error("Could not generate an incorrect guess.");
}

// Timer duration tests
assert.strictEqual(TURN_DURATION, 45000);

for (let digits = 4; digits <= 9; digits++) {
    assert.strictEqual(
        getOverallDuration(digits),
        (digits + 1) * 60000
    );
}

console.log("Timer duration tests passed.");

// Incorrect guess scoring
const scoringGame = createGame(players, 4, "overall");
const incorrectGuess = getIncorrectGuess(scoringGame.secret);

const incorrectResult = submitGuess(
    scoringGame,
    "player1",
    incorrectGuess
);

assert.strictEqual(incorrectResult.success, true);
assert.strictEqual(incorrectResult.score, 1);

console.log("Incorrect guess scoring passed.");

// Correct guess scoring
const correctGame = createGame(players, 4, "overall");

const correctResult = submitGuess(
    correctGame,
    "player1",
    correctGame.secret
);

assert.strictEqual(correctResult.success, true);
assert.strictEqual(correctResult.score, 21);
assert.strictEqual(correctResult.winner, "player1");

console.log("Correct guess bonus passed.");

// Turn expiration
const turnGame = createGame(players, 4, "turn");

const turnResult = expireTurn(turnGame, "player1");

assert.strictEqual(turnResult.status, "forfeit");
assert.strictEqual(turnResult.winner, "player2");

console.log("Turn expiration and forfeit passed.");

// Overall timer winner
const winnerGame = createGame(players, 4, "overall");

submitGuess(
    winnerGame,
    "player1",
    getIncorrectGuess(winnerGame.secret)
);

const winnerResult = finishOverallTimer(winnerGame);

assert.strictEqual(winnerResult.status, "finished");
assert.strictEqual(winnerResult.winner, "player1");

console.log("Overall timer winner test passed.");

// Overall timer draw
const drawGame = createGame(players, 4, "overall");

const drawResult = finishOverallTimer(drawGame);

assert.strictEqual(drawResult.status, "draw");
assert.strictEqual(drawResult.winner, null);

console.log("Overall timer draw test passed.");

// Reject guesses after turn deadline
const expiredGame = createGame(players, 4, "turn");
const expiredPlayer = expiredGame.players.get("player1");

expiredPlayer.turnDeadline = Date.now() - 1000;

const expiredGuessResult = submitGuess(
    expiredGame,
    "player1",
    getIncorrectGuess(expiredGame.secret)
);

assert.strictEqual(expiredGuessResult.success, false);
assert.strictEqual(
    expiredGuessResult.message,
    "Your turn timer has expired."
);

console.log("Expired turn guess rejection passed.");

console.log("\nALL TIMER MODE TESTS PASSED!");