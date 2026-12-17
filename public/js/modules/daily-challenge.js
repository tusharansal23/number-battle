// DAILY CHALLENGE SYSTEM
// =====================================

const DAILY_REWARD = 500;

let isDailyChallenge = false;

const dailyChallengeButton = document.getElementById("dailyChallengeButton");

function getTodayDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getDailyData() {
    try {
        return JSON.parse(localStorage.getItem("numberBattleDaily")) || {
            lastCompletedDate: null,
            streak: 0,
            completed: false
        };
    } catch (error) {
        return {
            lastCompletedDate: null,
            streak: 0,
            completed: false
        };
    }
}

function saveDailyData(data) {
    localStorage.setItem("numberBattleDaily", JSON.stringify(data));
}

function renderDailyChallenge() {
    const data = getDailyData();
    const today = getTodayDate();

    const completedToday = data.lastCompletedDate === today;

    document.getElementById("dailyStreak").textContent = data.streak;

    const status = document.getElementById("dailyChallengeStatus");
    const progress = document.getElementById("dailyProgressBar");

    if (completedToday) {
        status.textContent = "Completed ✓";
        progress.style.width = "100%";

        dailyChallengeButton.textContent = "Challenge Completed ✓";
        dailyChallengeButton.disabled = true;
    } else {
        status.textContent = "Not completed";
        progress.style.width = "0%";

        dailyChallengeButton.textContent = "Start Daily Challenge →";
        dailyChallengeButton.disabled = false;
    }
}

function completeDailyChallenge() {
    const data = getDailyData();
    const today = getTodayDate();

    if (data.lastCompletedDate === today) return;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const yesterdayString =
        `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;

    if (data.lastCompletedDate === yesterdayString) {
        data.streak++;
    } else {
        data.streak = 1;
    }

    data.lastCompletedDate = today;

    saveDailyData(data);

    // Award 500 bonus points
    const stats = getPlayerStats();
    stats.totalPoints += DAILY_REWARD;

    localStorage.setItem("numberBattleStats", JSON.stringify(stats));

    renderStats();
    renderDailyChallenge();


    // Refresh leaderboard with the bonus points
    updateLeaderboard();

    alert(`🎉 Daily Challenge Completed!\n\nYou earned ${DAILY_REWARD} bonus points!`);
}

dailyChallengeButton.addEventListener("click", () => {

    if (dailyChallengeButton.disabled) return;

    // Mark this game as a Daily Challenge
    isDailyChallenge = true;

    // Select Hard difficulty
    difficultySelect.value = "hard";

    // Update challenge information
    document.getElementById("dailyChallengeTitle").textContent =
        "Hard Mode Challenge";

    document.getElementById("dailyChallengeDescription").textContent =
        "Crack the 5-digit secret number within 10 attempts!";

    // Start a fresh game
    startGame();

    // Open the Play page
    window.showGamePage("play");

});

renderDailyChallenge();

// Run achievements after all feature modules are available
checkAchievements();
