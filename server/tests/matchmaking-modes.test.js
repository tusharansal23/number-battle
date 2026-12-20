const assert = require("assert");

const matchmakingManager = require("../multiplayer/matchmaking-manager");

function createPlayer(id, timerMode, digitCount) {
    return {
        id,
        name: `Player ${id}`,
        timerMode,
        digitCount
    };
}

// Same timer mode and digit count should match
const player1 = createPlayer("p1", "turn", 4);
const player2 = createPlayer("p2", "turn", 4);

assert.strictEqual(
    matchmakingManager.addPlayer(player1).matched,
    false
);

const sameModeResult = matchmakingManager.addPlayer(player2);

assert.strictEqual(sameModeResult.matched, true);
assert.deepStrictEqual(
    sameModeResult.players.map(player => player.id),
    ["p1", "p2"]
);

console.log("Same timer mode and digit count matching passed.");

// Different timer modes should not match
const player3 = createPlayer("p3", "turn", 4);
const player4 = createPlayer("p4", "overall", 4);

matchmakingManager.addPlayer(player3);

const differentModeResult = matchmakingManager.addPlayer(player4);

assert.strictEqual(differentModeResult.matched, false);

console.log("Different timer modes do not match.");

// Different digit counts should not match
const player5 = createPlayer("p5", "turn", 7);
const player6 = createPlayer("p6", "turn", 8);

matchmakingManager.addPlayer(player5);

const differentDigitsResult = matchmakingManager.addPlayer(player6);

assert.strictEqual(differentDigitsResult.matched, false);

console.log("Different digit counts do not match.");

// Waiting player removal
assert.strictEqual(matchmakingManager.isWaiting("p5"), true);

assert.strictEqual(
    matchmakingManager.removePlayer("p5"),
    true
);

assert.strictEqual(matchmakingManager.isWaiting("p5"), false);

console.log("Waiting player removal passed.");

console.log("\nALL MATCHMAKING MODE TESTS PASSED!");