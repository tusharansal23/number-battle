const { io } = require("socket.io-client");
const assert = require("assert");

const SERVER_URL = "http://localhost:3000";

function waitForEvent(socket, eventName) {
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            reject(new Error(`Timeout waiting for ${eventName}`));
        }, 5000);

        socket.once(eventName, (data) => {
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

        // Player 1 creates a room
        const roomCreatedPromise = waitForEvent(
            player1,
            "privateRoomCreated"
        );

        player1.emit("createPrivateRoom", {
            playerName: "Alice"
        });

        const room = await roomCreatedPromise;
        assert.strictEqual(room.players.length, 1);

        console.log("Private room created:", room.roomCode);

        // Player 2 joins the room
        const joinedPromise = waitForEvent(
            player1,
            "privateRoomJoined"
        );

        player2.emit("joinPrivateRoom", {
            playerName: "Bob",
            roomCode: room.roomCode
        });

        const joined = await joinedPromise;

        assert.strictEqual(joined.players.length, 2);
        assert.strictEqual(joined.status, "ready");

        console.log("Player 2 joined successfully.");

        // Player 2 leaves
        const leftPromise = waitForEvent(
            player1,
            "roomPlayerLeft"
        );

        player2.emit("leavePrivateRoom");

        const left = await leftPromise;

        assert.strictEqual(left.status, "waiting");
        assert.strictEqual(left.remainingPlayer.id, player1.id);

        console.log("Player 2 left. Room returned to waiting.");

        // Player 2 rejoins the same room
        const rejoinedPromise = waitForEvent(
            player1,
            "privateRoomJoined"
        );

        player2.emit("joinPrivateRoom", {
            playerName: "Bob",
            roomCode: room.roomCode
        });

        const rejoined = await rejoinedPromise;

        assert.strictEqual(rejoined.players.length, 2);

        console.log("Player 2 rejoined successfully.");
        console.log("ALL PRIVATE ROOM TESTS PASSED!");

    } catch (error) {
        console.error("TEST FAILED:", error);
        process.exitCode = 1;
    } finally {
        player1.disconnect();
        player2.disconnect();
    }
}

runTest();
