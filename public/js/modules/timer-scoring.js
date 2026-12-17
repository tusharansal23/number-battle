// Timer

function updateTimer() {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);

    const minutes = String(Math.floor(elapsed / 60)).padStart(2, "0");
    const seconds = String(elapsed % 60).padStart(2, "0");

    timerDisplay.textContent = `${minutes}:${seconds}`;
}

function getElapsedSeconds() {
    return Math.floor((Date.now() - startTime) / 1000);
}

function getElapsedTime() {
    return timerDisplay.textContent;
}

// Calculate score

function calculateScore() {
    const remainingAttempts = maxAttempts - attempts;
    const elapsedSeconds = getElapsedSeconds();

    const basePoints = 1000;
    const attemptBonus = remainingAttempts * 100;
    const speedBonus = Math.max(0, 300 - elapsedSeconds * 5);

    const total = (
        basePoints +
        attemptBonus +
        speedBonus
    ) * currentSettings.multiplier;

    return Math.round(total);
}
