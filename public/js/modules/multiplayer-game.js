// =====================================
// MULTIPLAYER GAMEPLAY
// =====================================

(function initializeMultiplayerGame() {

    const gameSection = document.getElementById("multiplayerGame");

    const digitInputsContainer = document.getElementById("multiplayerDigitInputs");
    const digitInstruction = document.getElementById("multiplayerDigitInstruction");
    const submitButton = document.getElementById("multiplayerSubmitGuess");
    const gameMessage = document.getElementById("multiplayerGameMessage");

    const yourName = document.getElementById("multiplayerYourName");
    const opponentName = document.getElementById("multiplayerOpponentName");

    const yourProgress = document.getElementById("multiplayerYourProgress");
    const opponentProgress = document.getElementById("multiplayerOpponentProgress");

    const yourProgressBar = document.getElementById("multiplayerYourProgressBar");
    const opponentProgressBar = document.getElementById("multiplayerOpponentProgressBar");

    const attemptsDisplay = document.getElementById("multiplayerAttempts");
    const remainingDisplay = document.getElementById("multiplayerRemaining");

    const guessHistory = document.getElementById("multiplayerGuessHistory");

    const resultSection = document.getElementById("multiplayerResult");
    const resultTitle = document.getElementById("multiplayerResultTitle");
    const resultMessage = document.getElementById("multiplayerResultMessage");

    const backButton = document.getElementById("multiplayerBackButton");

    const timerPanel = document.getElementById("multiplayerTimerPanel");
    const timerLabel = document.getElementById("multiplayerTimerLabel");
    const timerDisplay = document.getElementById("multiplayerTimer");
    const yourScore = document.getElementById("multiplayerYourScore");
    const opponentScore = document.getElementById("multiplayerOpponentScore");
    const leaveButton = document.getElementById("multiplayerLeaveButton");
    const finalScores = document.getElementById("multiplayerFinalScores");

    if (
        !gameSection ||
        !digitInputsContainer ||
        !submitButton ||
        !gameMessage ||
        !yourName ||
        !opponentName ||
        !yourProgress ||
        !opponentProgress ||
        !yourProgressBar ||
        !opponentProgressBar ||
        !attemptsDisplay ||
        !remainingDisplay ||
        !guessHistory ||
        !resultSection ||
        !resultTitle ||
        !resultMessage ||
        !backButton ||
        !timerPanel ||
        !timerLabel ||
        !timerDisplay ||
        !yourScore ||
        !opponentScore ||
        !leaveButton ||
        !finalScores
    ) {
        console.error("Multiplayer gameplay elements are missing.");
        return;
    }

    let mySocketId = null;
    let gameActive = false;
    let attemptsUsed = 0;
    let currentDigitCount = 4;
    let currentMaxAttempts = 10;
    let timerMode = "turn";

    function getSocket() {
        return window.multiplayerSocket.getSocket();
    }

    function setMessage(message) {
        gameMessage.textContent = message;
    }

    function formatTime(milliseconds) {
        const totalSeconds = Math.ceil(Math.max(0, milliseconds) / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    function updateTimer(data) {
        if (!data || !data.players) return;

        timerMode = data.timerMode || timerMode;

        let remainingMs = null;

        if (timerMode === "overall") {
            remainingMs = data.overallRemainingMs;
            timerLabel.textContent = "MATCH TIME REMAINING";
        } else {
            const me = data.players.find(player => player.id === mySocketId);
            remainingMs = me ? me.remainingMs : null;
            timerLabel.textContent = "YOUR TURN TIME";
        }

        if (remainingMs !== null && remainingMs !== undefined) {
            timerDisplay.textContent = formatTime(remainingMs);
            timerPanel.classList.toggle("is-urgent", remainingMs <= 10000);
        }
    }

    function updateScores(players) {
        if (!Array.isArray(players)) return;

        const me = players.find(player => player.id === mySocketId);
        const opponent = players.find(player => player.id !== mySocketId);

        if (me) yourScore.textContent = Number(me.score) || 0;
        if (opponent) opponentScore.textContent = Number(opponent.score) || 0;
    }

    function getDigitInputs() {
        return [...digitInputsContainer.querySelectorAll("input")];
    }

    function setInputsDisabled(disabled) {
        getDigitInputs().forEach(input => {
            input.disabled = disabled;
        });
    }

    function clearDigitInputs() {
        getDigitInputs().forEach(input => {
            input.value = "";
        });
    }

    // Generate the required number of digit boxes.
    function renderDigitInputs(digitCount) {
        currentDigitCount = digitCount;

        digitInputsContainer.innerHTML = "";

        digitInstruction.textContent =
            `Enter a ${digitCount}-digit number with unique digits. No leading zero.`;

        for (let i = 0; i < digitCount; i++) {
            const input = document.createElement("input");

            input.type = "text";
            input.inputMode = "numeric";
            input.maxLength = 1;
            input.className = "multiplayer-digit-input";
            input.autocomplete = "off";
            input.dataset.index = i;
            input.setAttribute("aria-label", `Digit ${i + 1}`);

            digitInputsContainer.appendChild(input);
        }
    }

    function updateProgress(element, bar, attempts) {
        const safeAttempts = Math.min(
            Math.max(attempts, 0),
            currentMaxAttempts
        );

        const percentage = (safeAttempts / currentMaxAttempts) * 100;

        element.textContent =
            `${safeAttempts} / ${currentMaxAttempts} attempts`;

        bar.style.width = `${percentage}%`;
    }

    function resetGameInterface() {
        attemptsUsed = 0;
        gameActive = false;
        timerMode = "turn";

        clearDigitInputs();
        setInputsDisabled(false);

        submitButton.disabled = false;

        attemptsDisplay.textContent = "0";
        remainingDisplay.textContent = "10";

        yourScore.textContent = "0";
        opponentScore.textContent = "0";

        timerLabel.textContent = "YOUR TURN TIME";
        timerDisplay.textContent = "00:45";
        timerPanel.classList.remove("is-urgent");

        leaveButton.hidden = true;
        leaveButton.disabled = false;
        leaveButton.textContent = "LEAVE GAME";

        finalScores.replaceChildren();

        updateProgress(yourProgress, yourProgressBar, 0);
        updateProgress(opponentProgress, opponentProgressBar, 0);

        guessHistory.innerHTML = `
            <div class="multiplayer-history-empty">
                Your guesses will appear here.
            </div>
        `;

        resultSection.hidden = true;
        setMessage("Make your first guess!");
    }

    function showGameplay(data) {
        const socket = getSocket();

        if (!socket) {
            console.error("Multiplayer socket is unavailable.");
            return;
        }

        mySocketId = socket.id;

        const players = data.players || [];

        const me = players.find(player => player.id === mySocketId);
        const opponent = players.find(player => player.id !== mySocketId);

        if (!me || !opponent) {
            console.error("Unable to identify both multiplayer players.");
            return;
        }

        currentMaxAttempts = Number(data.maxAttempts) || 10;

        renderDigitInputs(Number(data.digitCount) || 4);
        resetGameInterface();

        yourName.textContent = `${me.name} (You)`;
        opponentName.textContent = opponent.name;

        timerMode = data.timerMode || "turn";
        updateScores(players);
        updateTimer(data);

        leaveButton.hidden = false;
        leaveButton.disabled = false;
        leaveButton.textContent = "LEAVE GAME";

        gameActive = true;

        document.querySelector(".multiplayer-heading").hidden = true;
        document.querySelector(".multiplayer-player").hidden = true;
        document.querySelector(".multiplayer-actions").hidden = true;
        document.getElementById("multiplayerMessage").hidden = true;
        document.getElementById("multiplayerWaiting").hidden = true;
        document.querySelector(".quick-match-section").hidden = true;

        gameSection.hidden = false;

        setMessage("Game started! Find the secret number.");

        const firstInput = getDigitInputs()[0];

        if (firstInput) {
            firstInput.focus();
        }
    }

    function addGuessToHistory(data) {
        const emptyMessage = guessHistory.querySelector(
            ".multiplayer-history-empty"
        );

        if (emptyMessage) {
            emptyMessage.remove();
        }

        const item = document.createElement("div");
        item.className = "multiplayer-history-item";

        const guess = document.createElement("span");
        guess.className = "multiplayer-history-guess";
        guess.textContent = data.guess;

        const result = document.createElement("span");
        result.className = "multiplayer-history-result";
        result.textContent = `${data.bulls} Bulls · ${data.cows} Cows`;

        const attempt = document.createElement("span");
        attempt.className = "multiplayer-history-attempt";
        attempt.textContent = `Attempt ${data.attempt}`;

        item.append(guess, result, attempt);
        guessHistory.prepend(item);
    }

    function submitGuess() {
        if (!gameActive) return;

        const inputs = getDigitInputs();
        const guess = inputs.map(input => input.value).join("");

        if (!new RegExp(`^[1-9][0-9]{${currentDigitCount - 1}}$`).test(guess)) {
            setMessage(
                `Enter a valid ${currentDigitCount}-digit number without a leading zero.`
            );

            const emptyInput = inputs.find(input => !input.value);

            if (emptyInput) {
                emptyInput.focus();
            } else {
                inputs[0].focus();
            }

            return;
        }

        if (new Set(guess).size !== currentDigitCount) {
            setMessage("All digits must be unique.");
            inputs[0].focus();
            return;
        }

        const socket = getSocket();

        if (!socket || !socket.connected) {
            setMessage("Connection lost. Please wait for reconnection.");
            return;
        }

        submitButton.disabled = true;
        setInputsDisabled(true);

        setMessage("Checking your guess...");

        socket.emit("submitGuess", { guess });
    }

    function handleGuessResult(data) {
        attemptsUsed = data.attempt;

        attemptsDisplay.textContent = attemptsUsed;
        remainingDisplay.textContent = data.attemptsRemaining;

        updateProgress(yourProgress, yourProgressBar, attemptsUsed);

        addGuessToHistory(data);

        clearDigitInputs();

        if (data.bulls === currentDigitCount) {
            setMessage("🎉 Correct! You found the secret number!");
        } else {
            setMessage(
                `${data.bulls} Bulls and ${data.cows} Cows. Try again!`
            );
        }

        if (data.playerFinished) {
            setInputsDisabled(true);
            submitButton.disabled = true;

            if (data.bulls !== currentDigitCount) {
                setMessage(
                    `You've used all ${currentMaxAttempts} attempts. Waiting for your opponent...`
                );
            }

            return;
        }

        setInputsDisabled(false);
        submitButton.disabled = false;

        const firstInput = getDigitInputs()[0];

        if (firstInput) {
            firstInput.focus();
        }
    }

    function handleTimerUpdate(data) {
        if (!gameActive) return;

        updateTimer(data);
        updateScores(data.players);
    }

    function handleOpponentProgress(data) {
        updateScores(data.scores);

        if (data.playerId === mySocketId) return;

        updateProgress(
            opponentProgress,
            opponentProgressBar,
            data.attemptsUsed
        );

        if (data.finished) {
            opponentProgress.textContent = "Finished";
        }
    }

    function handleGameOver(data) {
        gameActive = false;

        setInputsDisabled(true);
        submitButton.disabled = true;

        leaveButton.hidden = true;
        leaveButton.disabled = false;
        leaveButton.textContent = "LEAVE GAME";

        resultSection.hidden = false;

        if (data.status === "draw") {
            resultTitle.textContent = "🤝 It's a Draw!";
            resultMessage.textContent = "The battle ended in a draw.";
        } else if (data.winnerId === mySocketId) {
            resultTitle.textContent = "🏆 You Won!";
            resultMessage.textContent = `${data.winnerName || "You"} won the battle!`;
        } else {
            resultTitle.textContent = "😔 You Lost!";
            resultMessage.textContent = `${data.winnerName || "Your opponent"} won the battle.`;
        }

        if (data.status === "forfeit") {
            resultMessage.textContent = data.reason || "Your opponent left the game.";
        }

        finalScores.replaceChildren();

        (data.scores || []).forEach(player => {
            const item = document.createElement("div");
            item.className = "multiplayer-final-score-item";

            const name = document.createElement("span");
            name.textContent = player.id === mySocketId
                ? "YOU"
                : (player.name || "OPPONENT");

            const score = document.createElement("strong");
            score.textContent = Number(player.score) || 0;

            item.append(name, score);
            finalScores.appendChild(item);
        });
    }

    function leaveGame() {
        if (!gameActive) return;

        const confirmed = window.confirm(
            "Are you sure you want to leave this battle? Your opponent will win by forfeit."
        );

        if (!confirmed) return;

        returnToLobby();
    }

    function returnToLobby() {
        const socket = getSocket();

        if (!socket || !socket.connected) {
            setMessage("Connection unavailable. Please try again.");
            return;
        }

        backButton.disabled = true;
        backButton.textContent = "LEAVING ROOM...";

        leaveButton.disabled = true;
        leaveButton.textContent = "LEAVING GAME...";

        socket.emit("leavePrivateRoom");
    }

    function handleRoomLeft() {
        gameSection.hidden = true;

        document.querySelector(".quick-match-section").hidden = false;
        document.getElementById("quickMatchButton").hidden = false;
        document.getElementById("cancelQuickMatchButton").hidden = true;
        document.getElementById("quickMatchStatus").hidden = true;
        document.querySelector(".multiplayer-heading").hidden = false;
        document.querySelector(".multiplayer-player").hidden = false;
        document.querySelector(".multiplayer-actions").hidden = false;
        document.getElementById("multiplayerMessage").hidden = false;

        resetGameInterface();

        backButton.disabled = false;
        backButton.textContent = "BACK TO LOBBY";
    }

    // Handle individual digit input.
    digitInputsContainer.addEventListener("input", event => {
        const input = event.target;

        if (!input.classList.contains("multiplayer-digit-input")) return;

        const inputs = getDigitInputs();
        const index = inputs.indexOf(input);

        input.value = input.value.replace(/\D/g, "").slice(-1);

        if (index === 0 && input.value === "0") {
            input.value = "";
            setMessage("The first digit cannot be zero.");
            return;
        }

        if (input.value && inputs[index + 1]) {
            inputs[index + 1].focus();
        }
    });

    // Keyboard navigation and Enter submission.
    digitInputsContainer.addEventListener("keydown", event => {
        const input = event.target;

        if (!input.classList.contains("multiplayer-digit-input")) return;

        const inputs = getDigitInputs();
        const index = inputs.indexOf(input);

        if (event.key === "Enter") {
            submitGuess();
            return;
        }

        if (event.key === "Backspace" && !input.value && inputs[index - 1]) {
            inputs[index - 1].focus();
        }

        if (event.key === "ArrowLeft" && inputs[index - 1]) {
            event.preventDefault();
            inputs[index - 1].focus();
        }

        if (event.key === "ArrowRight" && inputs[index + 1]) {
            event.preventDefault();
            inputs[index + 1].focus();
        }
    });

    // Allow pasting a complete number into the boxes.
    digitInputsContainer.addEventListener("paste", event => {
        const input = event.target;

        if (!input.classList.contains("multiplayer-digit-input")) return;

        event.preventDefault();

        const inputs = getDigitInputs();
        const startIndex = inputs.indexOf(input);

        const pastedDigits = event.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, currentDigitCount - startIndex);

        for (let i = 0; i < pastedDigits.length; i++) {
            const targetInput = inputs[startIndex + i];

            if (!targetInput) break;

            targetInput.value = pastedDigits[i];
        }

        const nextEmpty = inputs.find(target => !target.value);

        if (nextEmpty) {
            nextEmpty.focus();
        } else {
            inputs[inputs.length - 1].focus();
        }
    });

    submitButton.addEventListener("click", submitGuess);

    backButton.addEventListener("click", returnToLobby);
    leaveButton.addEventListener("click", leaveGame);

    let initializedSocket = null;

    function initialize(socket) {
        if (!socket || initializedSocket === socket) return;

        initializedSocket = socket;

        socket.on("gameStarted", showGameplay);
        socket.on("guessResult", handleGuessResult);

        socket.on("guessError", data => {
            setInputsDisabled(false);
            submitButton.disabled = false;

            setMessage(data.message || "Unable to submit your guess.");

            const firstInput = getDigitInputs()[0];

            if (firstInput) {
                firstInput.focus();
            }
        });

        socket.on("opponentProgress", handleOpponentProgress);
        socket.on("timerUpdate", handleTimerUpdate);
        socket.on("gameOver", handleGameOver);
        socket.on("privateRoomLeft", handleRoomLeft);

        console.log("Multiplayer gameplay socket listeners initialized.");
    }

    window.multiplayerGame = { initialize };

    console.log("Multiplayer gameplay module loaded.");

})();
