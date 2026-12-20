// =====================================
// MULTIPLAYER SOCKET CONNECTION
// =====================================

(function initializeMultiplayerSocket() {

    let socket = null;

    function connect() {
        if (socket && socket.connected) {
            return socket;
        }

        if (!socket) {
            socket = io();

            socket.on("connect", () => {
                console.log("Connected to multiplayer server:", socket.id);
            });

            socket.on("onlinePlayersCount", (count) => {
                const counter = document.getElementById("onlinePlayersCount");

                if (counter) {
                    counter.textContent = count;
                }
            });

            socket.on("disconnect", (reason) => {
                console.log("Disconnected from multiplayer server:", reason);
            });

            socket.on("connect_error", (error) => {
                console.error("Multiplayer connection failed:", error.message);
            });
        }

        return socket;
    }

    function getSocket() {
        return socket;
    }

    function disconnect() {
        if (socket) {
            socket.disconnect();
            socket = null;
        }
    }

    window.multiplayerSocket = {
        connect,
        getSocket,
        disconnect
    };

    // Connect automatically when the homepage loads
    connect();

})();