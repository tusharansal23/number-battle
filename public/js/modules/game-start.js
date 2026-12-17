function startGame() {
    currentDifficulty = difficultySelect.value;
    currentSettings = difficultySettings[currentDifficulty];

    maxAttempts = currentSettings.attempts;

    secretNumber = generateSecretNumber(currentSettings.digits);

    attempts = 0;
    gameOver = false;
    currentScore = 0;

    createDigitInputs(currentSettings.digits);

    document.querySelector(".secret-label").textContent =
    `ENTER YOUR ${currentSettings.digits}-DIGIT GUESS`;

    attemptsDisplay.textContent = "0";
    remainingDisplay.textContent = maxAttempts;
    timerDisplay.textContent = "00:00";
    scoreDisplay.textContent = "0";

    message.textContent =
        `Enter ${currentSettings.digits} unique digits to begin.`;
    message.style.color = "";

    historyCount.textContent = "0 GUESSES";

    historyList.innerHTML = `
        <div class="empty-history">
            Your guesses will appear here.
        </div>
    `;

    resultPanel.style.display = "none";
    resultPanel.innerHTML = "";

    submitButton.disabled = false;

    clearInterval(timerInterval);

    startTime = Date.now();
    timerInterval = setInterval(updateTimer, 1000);

    updateBestScore();

    digitInputs[0].focus();
}
