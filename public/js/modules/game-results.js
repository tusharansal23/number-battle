function endGame(result) {
    // Prevent the same game from being recorded more than once.
    if (gameOver) return;

    gameOver = true;

    playSound(result === "win" ? "win" : "loss");

    submitButton.disabled = true;
    clearInterval(timerInterval);

    const elapsed = getElapsedTime();

    resultPanel.style.display = "block";

    if (result === "win") {
        currentScore = calculateScore();
        scoreDisplay.textContent = currentScore.toLocaleString();


        recordGameResult(
            "win",
            getElapsedSeconds(),
            currentScore
        );

        saveMatchHistory(
            "win",
            getElapsedSeconds(),
            currentScore
        );

        if (isDailyChallenge) {
            completeDailyChallenge();
            isDailyChallenge = false;
        }

        checkAchievements();
        updateLeaderboard();

        const newBest = saveBestScore(currentScore);


        

        resultPanel.innerHTML = `
            <div class="result-icon">🏆</div>
            <h2 class="win-title">CODE CRACKED!</h2>

            <p class="result-description">
                Incredible! You discovered the secret number.
            </p>

            <div class="revealed-number">${secretNumber}</div>

            <div class="result-details">
                <div>
                    <strong>${attempts}/${maxAttempts}</strong>
                    <span>ATTEMPTS</span>
                </div>

                <div>
                    <strong>${elapsed}</strong>
                    <span>TIME TAKEN</span>
                </div>
            </div>

            <div class="result-score">
                +${currentScore.toLocaleString()} POINTS
            </div>

            <p class="result-footer">
                ${newBest ? "🌟 NEW PERSONAL BEST!" : "You're a true Number Master!"}
            </p>
        `;

        return;
    }

        recordGameResult(
            "loss",
            getElapsedSeconds(),
            0
        );

        saveMatchHistory(
            "loss",
            getElapsedSeconds(),
            0
        );

    checkAchievements();
    isDailyChallenge = false;
    updateLeaderboard();



    resultPanel.innerHTML = `
        <div class="result-icon">😔</div>
        <h2 class="loss-title">CHALLENGE FAILED!</h2>

        <p class="result-description">
            You've used all your attempts. Better luck next time!
        </p>

        <div class="result-details">
            <div>
                <strong>${attempts}/${maxAttempts}</strong>
                <span>ATTEMPTS</span>
            </div>

            <div>
                <strong>${elapsed}</strong>
                <span>TIME TAKEN</span>
            </div>
        </div>

        <button class="reward-btn" id="watchAdBtn">
            📺 WATCH AN AD TO REVEAL
        </button>

        <p class="ad-status" id="adStatus">
            Earn a reward by completing a video advertisement.
        </p>

        <div class="revealed-number" id="revealedNumber"
             style="display:none"></div>
    `;

    document.getElementById("watchAdBtn")
        .addEventListener("click", handleRewardedAd);
}

