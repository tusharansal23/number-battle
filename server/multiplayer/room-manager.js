const generateRoomCode = require("../utils/generate-room-code");

const rooms = new Map();
const playerRooms = new Map();

const MAX_PLAYERS = 2;
const MIN_DIGITS = 4;
const MAX_DIGITS = 9;

function createRoom(player, digitCount = 4, timerMode = "turn") {

    if (
        !Number.isInteger(digitCount) ||
        digitCount < MIN_DIGITS ||
        digitCount > MAX_DIGITS
    ) {
        return { error: "Battle length must be between 4 and 9 digits." };
    }

    if (!["turn", "overall"].includes(timerMode)) {
        return { error: "Please select a valid battle timer mode." };
    }

    const roomCode = generateRoomCode(rooms);

    const room = {
        code: roomCode,
        players: [player],
        digitCount,
        timerMode,
        status: "waiting",
        createdAt: Date.now()
    };

    rooms.set(roomCode, room);
    playerRooms.set(player.id, roomCode);

    return room;
}

function joinRoom(player, roomCode) {
    const code = String(roomCode || "").trim().toUpperCase();

    if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) {
        return { error: "Please enter a valid 6-character room code." };
    }

    const room = rooms.get(code);

    if (!room) {
        return { error: "Room not found. Check the code and try again." };
    }

    if (room.players.length >= MAX_PLAYERS) {
        return { error: "This room is already full." };
    }

    room.players.push(player);
    room.status = "ready";

    playerRooms.set(player.id, code);

    return { room };
}

function leaveRoom(playerId) {
    const roomCode = playerRooms.get(playerId);

    if (!roomCode) return null;

    const room = rooms.get(roomCode);

    playerRooms.delete(playerId);

    if (!room) return null;

    room.players = room.players.filter(
        player => player.id !== playerId
    );

    if (room.players.length === 0) {
        rooms.delete(roomCode);

        return {
            roomCode,
            remainingPlayer: null,
            deleted: true
        };
    }

    room.status = "waiting";

    return {
        roomCode,
        remainingPlayer: room.players[0],
        deleted: false
    };
}

function getPlayerRoom(playerId) {
    const roomCode = playerRooms.get(playerId);

    if (!roomCode) return null;

    return rooms.get(roomCode) || null;
}

module.exports = {
    createRoom,
    joinRoom,
    leaveRoom,
    getPlayerRoom
};
