// =====================================
// MULTIPLAYER LOBBY
// =====================================

(function initializeMultiplayerLobby() {

    // Lobby elements
    const playerNameInput = document.getElementById("multiplayerPlayerName");
    const roomCodeInput = document.getElementById("roomCodeInput");
    const battleDigitCountInput = document.getElementById("battleDigitCount");
    const timerModeInput = document.getElementById("multiplayerTimerMode");

    const createRoomButton = document.getElementById("createRoomButton");
    const joinRoomButton = document.getElementById("joinRoomButton");
    const quickMatchButton = document.getElementById("quickMatchButton");
    const cancelQuickMatchButton = document.getElementById("cancelQuickMatchButton");


    const quickMatchSection = document.querySelector(".quick-match-section");
    const privateRoomActions = document.querySelector(".multiplayer-actions");

    const quickMatchStatus = document.getElementById("quickMatchStatus");
    const quickMatchStatusText = document.getElementById("quickMatchStatusText");
    const multiplayerMessage = document.getElementById("multiplayerMessage");

    const multiplayerWaiting = document.getElementById("multiplayerWaiting");

    const createdRoomCode = document.getElementById("createdRoomCode");
    const copyRoomCodeButton = document.getElementById("copyRoomCodeButton");
    const roomPlayers = document.getElementById("roomPlayers");
    const leaveRoomButton = document.getElementById("leaveRoomButton");

    let currentRoomCode = null;
    let socketListenersRegistered = false;
    let isSearchingForMatch = false;

    // Validate required elements
    if (
        !playerNameInput ||
        !roomCodeInput ||
        !battleDigitCountInput ||
        !timerModeInput ||
        !createRoomButton ||
        !joinRoomButton ||
        !quickMatchButton ||
        !cancelQuickMatchButton ||
        !quickMatchSection ||
        !privateRoomActions ||
        !quickMatchStatus ||
        !quickMatchStatusText ||
        !multiplayerMessage ||
        !multiplayerWaiting ||
        !createdRoomCode ||
        !copyRoomCodeButton ||
        !roomPlayers ||
        !leaveRoomButton
    ) {
        console.error("Multiplayer lobby elements are missing.");
        return;
    }

    // Display status messages
    function showMessage(message) {
        multiplayerMessage.textContent = message;
    }

    // Reset lobby interface
    function resetLobby() {
        currentRoomCode = null;

        multiplayerWaiting.hidden = true;
        createdRoomCode.textContent = "";
        roomPlayers.textContent = "";

        showMessage("You have left the room.");
    }

    // Display room information
    function displayRoom(data) {
        currentRoomCode = data.roomCode;

        createdRoomCode.textContent = data.roomCode;

        roomPlayers.textContent = data.players
            .map(player => player.name)
            .join("  vs  ");

        multiplayerWaiting.hidden = false;

        showMessage(
            data.players.length === 2
                ? "Both players are connected!"
                : "Room created. Waiting for your opponent..."
        );
    }

    // Register Socket.IO event listeners once
    function registerSocketListeners(socket) {

        if (socketListenersRegistered) return;

        socketListenersRegistered = true;

        socket.on("privateRoomCreated", data => {
            displayRoom(data);
        });

        socket.on("privateRoomJoined", data => {
            displayRoom(data);
        });

        socket.on("privateRoomError", data => {
            showMessage(data.message || "Something went wrong.");
        });

        // Quick Match events
        socket.on("quickMatchWaiting", data => {
            isSearchingForMatch = true;

            quickMatchButton.hidden = true;
            cancelQuickMatchButton.hidden = false;

            privateRoomActions.hidden = true;

            quickMatchStatus.hidden = false;
            quickMatchStatusText.textContent =
                data.message || "Searching for an opponent...";

            showMessage("Looking for another player...");
        });

        socket.on("quickMatchFound", data => {
            isSearchingForMatch = false;

            quickMatchStatus.hidden = true;
            currentRoomCode = data.roomCode;

            showMessage("Opponent found! Preparing your battle...");
        });

        socket.on("quickMatchCancelled", () => {
            isSearchingForMatch = false;

            quickMatchButton.hidden = false;
            cancelQuickMatchButton.hidden = true;

            quickMatchStatus.hidden = true;
            privateRoomActions.hidden = false;

            showMessage("Quick Match search cancelled.");
        });

        socket.on("quickMatchError", data => {
            isSearchingForMatch = false;

            quickMatchButton.hidden = false;
            cancelQuickMatchButton.hidden = true;

            quickMatchStatus.hidden = true;
            privateRoomActions.hidden = false;

            showMessage(data.message || "Unable to find a match. Please try again.");
        });

        socket.on("gameStarted", () => {
            showMessage("Both players connected! Game starting...");
            console.log("Multiplayer game started:", currentRoomCode);
        });

        socket.on("roomPlayerLeft", data => {
            showMessage(data.message || "Your opponent left the room.");

            if (data.remainingPlayer) {
                roomPlayers.textContent = data.remainingPlayer.name;
            }
        });

        socket.on("privateRoomLeft", () => {
            resetLobby();
        });

        socket.on("connect_error", error => {
            showMessage("Connection failed: " + error.message);
        });

        socket.on("disconnect", () => {
            showMessage("Disconnected from multiplayer server.");
        });
    }

    // Get socket and prepare event listeners
    function getSocket() {
        const socket = window.multiplayerSocket.connect();

        registerSocketListeners(socket);
        window.multiplayerGame.initialize(socket);

        return socket;
    }

    // Find an opponent automatically
    quickMatchButton.addEventListener("click", () => {

        const playerName = playerNameInput.value.trim();

        if (!playerName) {
            showMessage("Please enter your player name.");
            playerNameInput.focus();
            return;
        }

        const socket = getSocket();

        quickMatchButton.hidden = true;
        cancelQuickMatchButton.hidden = false;

        showMessage("Connecting to Quick Match...");

        const timerMode = timerModeInput.value;

        socket.emit("quickMatch", {
            playerName,
            timerMode,
            digitCount: 4
        });
    });

    // Cancel opponent search
    cancelQuickMatchButton.addEventListener("click", () => {

        if (!isSearchingForMatch) return;

        const socket = getSocket();

        showMessage("Cancelling search...");
        socket.emit("cancelQuickMatch");
    });

    // Create private room
    createRoomButton.addEventListener("click", () => {

        const playerName = playerNameInput.value.trim();

        if (!playerName) {
            showMessage("Please enter your player name.");
            playerNameInput.focus();
            return;
        }

        const digitCount = Number(battleDigitCountInput.value);
        const timerMode = timerModeInput.value;

        if (!Number.isInteger(digitCount) || digitCount < 4 || digitCount > 9) {
            showMessage("Please select a battle length between 4 and 9 digits.");
            return;
        }

        const socket = getSocket();

        showMessage("Creating your room...");

        socket.emit("createPrivateRoom", {
            playerName,
            digitCount,
            timerMode
        });
    });

    // Join private room
    joinRoomButton.addEventListener("click", () => {

        const playerName = playerNameInput.value.trim();
        const roomCode = roomCodeInput.value.trim().toUpperCase();

        if (!playerName) {
            showMessage("Please enter your player name.");
            playerNameInput.focus();
            return;
        }

        if (!/^[A-HJ-NP-Z2-9]{6}$/.test(roomCode)) {
            showMessage("Please enter a valid 6-character room code.");
            roomCodeInput.focus();
            return;
        }

        const socket = getSocket();

        showMessage("Joining room...");

        socket.emit("joinPrivateRoom", {
            playerName,
            roomCode
        });
    });

    // Copy room code
    copyRoomCodeButton.addEventListener("click", async () => {

        if (!currentRoomCode) return;

        try {
            await navigator.clipboard.writeText(currentRoomCode);
            showMessage("Room code copied!");
        } catch (error) {
            showMessage("Unable to copy room code. Please copy it manually.");
        }
    });

    // Leave room
    leaveRoomButton.addEventListener("click", () => {

        if (!currentRoomCode) return;

        const socket = getSocket();

        showMessage("Leaving room...");

        socket.emit("leavePrivateRoom");
    });

})();
