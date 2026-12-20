const { io } = require("socket.io-client");
const assert = require("assert");

const SERVER_URL = "http://localhost:3000";

function waitForEvent(socket, eventName) {
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            reject(new Error(`Timeout waiting for ${eventName}`));
        }, 5000);

        socket.once(eventName, data => {
            clearTimeout(timeout);
            resolve(data);
        });
    });
}

async function runTest() {
    const player1 = io(SERVER_URL);
    const player2 = io(SERVER_URL);
    const player3 = io(SERVER_URL);

    try {
        await Promise.all([
            waitForEvent(player1, "connect"),
            waitForEvent(player2, "connect"),
            waitForEvent(player3, "connect")
        ]);

        console.log("Three players connected.");

        // Player 1 enters Quick Match queue
        const waiting1 = waitForEvent(player1, "quickMatchWaiting");

        player1.emit("quickMatch", {
            playerName: "Alice"
        });

        const firstWaiting = await waiting1;

        assert.ok(firstWaiting.message);
        console.log("Player 1 entered matchmaking queue.");

        // Prepare listeners before Player 2 joins
        const found1 = waitForEvent(player1, "quickMatchFound");
        const found2 = waitForEvent(player2, "quickMatchFound");
        const started1 = waitForEvent(player1, "gameStarted");
        const started2 = waitForEvent(player2, "gameStarted");

        // Player 2 enters Quick Match
        player2.emit("quickMatch", {
            playerName: "Bob"
        });

        const [match1, match2, game1, game2] = await Promise.all([
            found1,
            found2,
            started1,
            started2
        ]);

        assert.strictEqual(match1.roomCode, match2.roomCode);
        assert.strictEqual(game1.roomCode, game2.roomCode);
        assert.strictEqual(game1.digitCount, 4);
        assert.strictEqual(game1.maxAttempts, 10);
        assert.strictEqual(game1.players.length, 2);

        console.log("Both players automatically matched.");
        console.log("Both players received gameStarted.");
        console.log("Default 4-digit battle and 10 attempts verified.");

        // Test cancellation
        const waiting3 = waitForEvent(player3, "quickMatchWaiting");

        player3.emit("quickMatch", {
            playerName: "Charlie"
        });

        await waiting3;

        const cancelled = waitForEvent(player3, "quickMatchCancelled");

        player3.emit("cancelQuickMatch");

        await cancelled;

        console.log("Quick Match cancellation verified.");

        console.log("ALL QUICK MATCH TESTS PASSED!");

    } catch (error) {
        console.error("TEST FAILED:", error);
        process.exitCode = 1;
    } finally {
        player1.disconnect();
        player2.disconnect();
        player3.disconnect();
    }
}

runTest();
