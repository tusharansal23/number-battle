// Read saved best score
function getBestScore() {
    return Number(localStorage.getItem("numberBattleBestScore")) || 0;
}

// Update best score display
function updateBestScore() {
    bestScoreDisplay.textContent = getBestScore().toLocaleString();
}

// Save best score
function saveBestScore(score) {
    const bestScore = getBestScore();

    if (score > bestScore) {
        localStorage.setItem("numberBattleBestScore", score);
        updateBestScore();
        return true;
    }

    return false;
}
