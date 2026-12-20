const crypto = require("crypto");

const ROOM_CODE_LENGTH = 6;
const CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateRoomCode(rooms) {
    let code;

    do {
        code = Array.from(
            { length: ROOM_CODE_LENGTH },
            () => CHARACTERS[crypto.randomInt(CHARACTERS.length)]
        ).join("");
    } while (rooms.has(code));

    return code;
}

module.exports = generateRoomCode;
