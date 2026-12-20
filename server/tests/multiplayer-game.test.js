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

    try {
        await Promise.all([
            waitForEvent(player1, "connect"),
            waitForEvent(player2, "connect")
        ]);

        console.log("Both players connected.");

        // Player 1 creates a private room
        const roomPromise = waitForEvent(player1, "privateRoomCreated");

        player1.emit("createPrivateRoom", {
            playerName: "Alice"
        });

        const room = await roomPromise;

        // Prepare listeners before player 2 joins
        const player1Started = waitForEvent(player1, "gameStarted");
        const player2Started = waitForEvent(player2, "gameStarted");

        const joinedPromise = waitForEvent(player1, "privateRoomJoined");

        player2.emit("joinPrivateRoom", {
            playerName: "Bob",
            roomCode: room.roomCode
        });

        await joinedPromise;

        const [game1, game2] = await Promise.all([
            player1Started,
            player2Started
        ]);

        assert.strictEqual(game1.roomCode, room.roomCode);
        assert.strictEqual(game2.roomCode, room.roomCode);
        assert.strictEqual(game1.maxAttempts, 10);

        // Ensure the secret is never sent to clients
        assert.strictEqual("secret" in game1, false);
        assert.strictEqual("secret" in game2, false);

        console.log("Both players received gameStarted.");

        // Verify invalid guesses are rejected
        const invalidGuessPromise = waitForEvent(player1, "guessError");

        player1.emit("submitGuess", {
            guess: "1123"
        });

        const invalidResult = await invalidGuessPromise;

        assert.ok(invalidResult.message.includes("repeated"));

        console.log("Invalid guess rejected successfully.");

        // Verify a valid guess is accepted privately
        const guessResultPromise = waitForEvent(player1, "guessResult");
        const opponentProgressPromise = waitForEvent(player2, "opponentProgress");

        player1.emit("submitGuess", {
            guess: "1234"
        });

        const [guessResult, opponentProgress] = await Promise.all([
            guessResultPromise,
            opponentProgressPromise
        ]);

        assert.strictEqual(guessResult.attempt, 1);
        assert.strictEqual(guessResult.attemptsRemaining, 9);

        // Opponent receives progress information
        assert.strictEqual(opponentProgress.playerName, "Alice");
        assert.strictEqual(opponentProgress.attemptsUsed, 1);

        // Opponent must not receive the actual guess result
        assert.strictEqual("guess" in opponentProgress, false);
        assert.strictEqual("bulls" in opponentProgress, false);
        assert.strictEqual("cows" in opponentProgress, false);

        console.log("Valid guess accepted successfully.");
        console.log("Opponent guess privacy verified.");

        // Verify opponent wins when a player disconnects
        const forfeitPromise = waitForEvent(player1, "gameOver");

        player2.disconnect();

        const forfeitResult = await forfeitPromise;

        assert.strictEqual(forfeitResult.status, "forfeit");
        assert.strictEqual(forfeitResult.winnerId, player1.id);
        assert.strictEqual(forfeitResult.winnerName, "Alice");

        console.log("Opponent wins by forfeit after disconnection.");

        console.log("MULTIPLAYER GAME TESTS PASSED!");

    } catch (error) {
        console.error("TEST FAILED:", error);
        process.exitCode = 1;
    } finally {
        player1.disconnect();
        player2.disconnect();
    }
}

runTest();