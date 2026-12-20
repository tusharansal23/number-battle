const assert = require("assert");

const generateSecretNumber = require("../utils/generate-secret-number");

const {
    validateGuess,
    calculateBullsAndCows
} = require("../multiplayer/game-validator");

const {
    createGame,
    submitGuess,
    MAX_ATTEMPTS
} = require("../multiplayer/game-engine");

// Test secret number generation
const secret = generateSecretNumber();

assert.strictEqual(secret.length, 4);
assert.notStrictEqual(secret[0], "0");
assert.strictEqual(new Set(secret).size, 4);

console.log("Secret number generation passed.");

// Test guess validation
assert.strictEqual(validateGuess("1234").valid, true);
assert.strictEqual(validateGuess("123").valid, false);
assert.strictEqual(validateGuess("1123").valid, false);
assert.strictEqual(validateGuess("0123").valid, false);

console.log("Guess validation passed.");

// Test Bulls and Cows
const result = calculateBullsAndCows("9876", "9678");

assert.deepStrictEqual(result, {
    bulls: 2,
    cows: 2
});

console.log("Bulls and Cows calculation passed.");

// Test winner detection
const players = [
    { id: "player1", name: "Alice" },
    { id: "player2", name: "Bob" }
];

const winningGame = createGame(players);
winningGame.secret = "9876";

const winningResult = submitGuess(
    winningGame,
    "player1",
    "9876"
);

assert.strictEqual(winningResult.gameStatus, "finished");
assert.strictEqual(winningResult.winner, "player1");

console.log("Winner detection passed.");

// Ensure guesses are rejected after the game ends
const rejectedAfterWin = submitGuess(
    winningGame,
    "player2",
    "1234"
);

assert.strictEqual(rejectedAfterWin.success, false);
assert.strictEqual(winningGame.status, "finished");

console.log("Post-win guess rejection passed.");

// Test independent player attempts and draw
const drawGame = createGame(players);
drawGame.secret = "9876";

for (let i = 0; i < MAX_ATTEMPTS; i++) {
    submitGuess(drawGame, "player1", "1234");
}

assert.strictEqual(
    drawGame.players.get("player1").attempts,
    MAX_ATTEMPTS
);

assert.strictEqual(drawGame.status, "playing");

for (let i = 0; i < MAX_ATTEMPTS; i++) {
    submitGuess(drawGame, "player2", "1234");
}

assert.strictEqual(drawGame.status, "draw");

console.log("Independent attempts and draw detection passed.");

// Ensure an exhausted player cannot submit an 11th guess
const rejectedAfterLimit = submitGuess(
    drawGame,
    "player1",
    "5678"
);

assert.strictEqual(rejectedAfterLimit.success, false);
assert.strictEqual(
    drawGame.players.get("player1").attempts,
    MAX_ATTEMPTS
);

console.log("Maximum attempt enforcement passed.");

console.log("\nALL GAME ENGINE TESTS PASSED!");
