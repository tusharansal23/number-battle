const roomManager = require("./room-manager");
const cleanPlayerName = require("../utils/clean-player-name");
const gameSessionManager = require("./game-session-manager");
const matchmakingManager = require("./matchmaking-manager");

function leaveCurrentRoom(socket, io) {
    const room = roomManager.getPlayerRoom(socket.id);

    if (!room) return;

    const game = gameSessionManager.getGame(room.code);

    const result = roomManager.leaveRoom(socket.id);

    if (!result) return;

    socket.leave(result.roomCode);

    if (game && game.status === "playing" && result.remainingPlayer) {
        io.to(result.roomCode).emit("gameOver", {
            status: "forfeit",
            winnerId: result.remainingPlayer.id,
            winnerName: result.remainingPlayer.name,
            reason: "Your opponent left the game.",
            scores: gameSessionManager.getTimerData(game).players
        });
    }

    gameSessionManager.removeGame(result.roomCode);

    io.to(result.roomCode).emit("roomPlayerLeft", {
        message: "The other player left the room.",
        remainingPlayer: result.remainingPlayer,
        status: result.deleted ? "closed" : "waiting"
    });
}

function removeFromMatchmaking(socket) {
    const removed = matchmakingManager.removePlayer(socket.id);

    if (removed) {
        socket.emit("quickMatchCancelled", {
            success: true,
            message: "Quick Match cancelled because you entered a private room."
        });

        console.log(`Player ${socket.id} removed from Quick Match queue.`);
    }
}

function registerMultiplayer(io) {
    io.on("connection", (socket) => {

        // Quick Match matchmaking
        socket.on("quickMatch", (data = {}) => {
            matchmakingManager.removePlayer(socket.id);
            leaveCurrentRoom(socket, io);

            const timerMode = data.timerMode || "turn";
            const digitCount = Number(data.digitCount ?? 4);

            if (!["turn", "overall"].includes(timerMode)) {
                socket.emit("quickMatchError", {
                    message: "Please select a valid battle timer mode."
                });
                return;
            }

            if (!Number.isInteger(digitCount) || digitCount < 4 || digitCount > 9) {
                socket.emit("quickMatchError", {
                    message: "Battle length must be between 4 and 9 digits."
                });
                return;
            }

            const player = {
                id: socket.id,
                name: cleanPlayerName(data.playerName),
                timerMode,
                digitCount
            };

            const result = matchmakingManager.addPlayer(player);

            if (!result.success) {
                socket.emit("quickMatchError", {
                    message: result.message
                });
                return;
            }

            if (!result.matched) {
                socket.emit("quickMatchWaiting", {
                    message: "Searching for an opponent..."
                });

                console.log(`${player.name} entered Quick Match queue.`);
                return;
            }

            const [firstPlayer, secondPlayer] = result.players;

            const room = roomManager.createRoom(firstPlayer, firstPlayer.digitCount, firstPlayer.timerMode);

            if (room.error) {
                socket.emit("quickMatchError", {
                    message: room.error
                });
                return;
            }

            const joinResult = roomManager.joinRoom(
                secondPlayer,
                room.code
            );

            if (joinResult.error) {
                roomManager.leaveRoom(firstPlayer.id);

                io.to(firstPlayer.id).emit("quickMatchError", {
                    message: "Unable to create your match. Please try again."
                });

                socket.emit("quickMatchError", {
                    message: joinResult.error
                });
                return;
            }

            room.players.forEach(roomPlayer => {
                const playerSocket = io.sockets.sockets.get(roomPlayer.id);

                if (playerSocket) {
                    playerSocket.join(room.code);
                }
            });

            io.to(room.code).emit("quickMatchFound", {
                success: true,
                roomCode: room.code,
                players: room.players,
                digitCount: room.digitCount
            });

            const gameResult = gameSessionManager.startGame(
                room.code,
                room.players,
                room.digitCount,
                room.timerMode,
                io
            );

            if (gameResult.success) {
                io.to(room.code).emit("gameStarted", {
                    success: true,
                    roomCode: room.code,
                    players: room.players.map(roomPlayer => ({
                        id: roomPlayer.id,
                        name: roomPlayer.name
                    })),
                    digitCount: room.digitCount,
                    maxAttempts: gameResult.game.maxAttempts,
                    ...gameSessionManager.getTimerData(gameResult.game)
                });

                console.log(
                    `Quick Match started: ${firstPlayer.name} vs ${secondPlayer.name}`
                );
            } else {
                io.to(room.code).emit("quickMatchError", {
                    message: gameResult.message
                });
            }
        });

        // Cancel Quick Match
        socket.on("cancelQuickMatch", () => {
            const removed = matchmakingManager.removePlayer(socket.id);

            if (removed) {
                socket.emit("quickMatchCancelled", {
                    success: true
                });

                console.log(`Player ${socket.id} cancelled Quick Match.`);
            }
        });

        // Create a private room
        socket.on("createPrivateRoom", (data = {}) => {
            removeFromMatchmaking(socket);
            leaveCurrentRoom(socket, io);

            const player = {
                id: socket.id,
                name: cleanPlayerName(data.playerName)
            };

            const digitCount = Number(data.digitCount ?? 4);
            const timerMode = data.timerMode || "turn";
            const room = roomManager.createRoom(player, digitCount, timerMode);

            if (room.error) {
                socket.emit("privateRoomError", {
                    message: room.error
                });
                return;
            }

            socket.join(room.code);

            socket.emit("privateRoomCreated", {
                success: true,
                roomCode: room.code,
                players: room.players,
                digitCount: room.digitCount,
                timerMode: room.timerMode,
                status: room.status
            });

            console.log(
                `Private room created: ${room.code} (${room.digitCount} digits)`
            );
        });

        // Join an existing private room
        socket.on("joinPrivateRoom", (data = {}) => {
            removeFromMatchmaking(socket);
            leaveCurrentRoom(socket, io);

            const player = {
                id: socket.id,
                name: cleanPlayerName(data.playerName)
            };

            const result = roomManager.joinRoom(player, data.roomCode);

            if (result.error) {
                socket.emit("privateRoomError", {
                    message: result.error
                });
                return;
            }

            const room = result.room;

            socket.join(room.code);

            io.to(room.code).emit("privateRoomJoined", {
                success: true,
                roomCode: room.code,
                players: room.players,
                digitCount: room.digitCount,
                timerMode: room.timerMode,
                status: room.status
            });

            // Start game when both players have joined
            if (room.status === "ready") {
                const gameResult = gameSessionManager.startGame(
                    room.code,
                    room.players,
                    room.digitCount,
                room.timerMode,
                io
                );

                if (gameResult.success) {
                    io.to(room.code).emit("gameStarted", {
                        success: true,
                        roomCode: room.code,
                        players: room.players.map(player => ({
                            id: player.id,
                            name: player.name
                        })),
                        digitCount: room.digitCount,
                        maxAttempts: gameResult.game.maxAttempts,
                    ...gameSessionManager.getTimerData(gameResult.game)
                    });

                        console.log(
                        `Multiplayer game started in room ${room.code} (${room.digitCount} digits)`
                    );
                } else {
                    io.to(room.code).emit("privateRoomError", {
                        message: gameResult.message
                    });
                }
            }

            console.log(`${player.name} joined room ${room.code}`);
        });

        // Handle multiplayer guess submission
        socket.on("submitGuess", (data = {}) => {
            const room = roomManager.getPlayerRoom(socket.id);

            if (!room) {
                socket.emit("guessError", {
                    message: "You are not in a room."
                });
                return;
            }

            const result = gameSessionManager.submitPlayerGuess(
                room.code,
                socket.id,
                data.guess
            );

            if (!result.success) {
                socket.emit("guessError", {
                    message: result.message
                });
                return;
            }

            const currentPlayer = room.players.find(
                player => player.id === socket.id
            );


            socket.emit("guessResult", {
                ...result.result,
                attemptsRemaining: result.attemptsRemaining,
                playerFinished: result.playerFinished
            });

            io.to(room.code).emit("opponentProgress", {
                playerId: socket.id,
                playerName: room.players.find(
                    player => player.id === socket.id
                ).name,
                attemptsUsed: result.result.attempt,
                finished: result.playerFinished,
                scores: result.scores
            });

            if (result.gameStatus === "finished" || result.gameStatus === "draw") {
                const winner = room.players.find(
                    player => player.id === result.winner
                );

                io.to(room.code).emit("gameOver", {
                    status: result.gameStatus,
                    winnerId: result.winner,
                    winnerName: winner ? winner.name : null,
                    scores: result.scores,
                    reason: result.gameStatus === "draw"
                        ? "Both players used all their attempts."
                        : "A player guessed the secret number."
                });

                console.log(
                    `Game ended in room ${room.code}: ${result.gameStatus}`
                );

                gameSessionManager.removeGame(room.code);
            }
        });

        // Leave a room manually
        socket.on("leavePrivateRoom", () => {
            leaveCurrentRoom(socket, io);

            socket.emit("privateRoomLeft", {
                success: true
            });
        });

        // Handle disconnection
        socket.on("disconnect", () => {
            matchmakingManager.removePlayer(socket.id);
            leaveCurrentRoom(socket, io);

            console.log("Player disconnected:", socket.id);
        });
    });
}

module.exports = {
    registerMultiplayer
};
