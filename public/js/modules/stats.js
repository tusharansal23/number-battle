// =====================================
// PLAYER STATISTICS
// =====================================

// Get legacy local statistics for achievements and daily rewards.
function getPlayerStats() {
    try {
        return JSON.parse(localStorage.getItem("numberBattleStats")) || {
            gamesPlayed: 0,
            wins: 0,
            losses: 0,
            totalPoints: 0,
            bestTime: null
        };
    } catch (error) {
        console.error("Could not load player statistics:", error);

        return {
            gamesPlayed: 0,
            wins: 0,
            losses: 0,
            totalPoints: 0,
            bestTime: null
        };
    }
}

// Display account statistics from the database.
function renderAccountStats(stats) {
    const grid = document.querySelector(".stats-grid");
    const guestMessage = document.getElementById("statsGuestMessage");

    if (!grid || !guestMessage) return;

    grid.style.display = "grid";
    guestMessage.style.display = "none";

    const gamesPlayed = Number(stats.games_played) || 0;
    const wins = Number(stats.wins) || 0;
    const losses = Number(stats.losses) || 0;
    const totalPoints = Number(stats.total_points) || 0;
    const bestTime = stats.best_time !== null
        ? Number(stats.best_time)
        : null;

    const winRate = gamesPlayed > 0
        ? Math.round((wins / gamesPlayed) * 100)
        : 0;

    document.getElementById("gamesPlayed").textContent = gamesPlayed;
    document.getElementById("totalWins").textContent = wins;
    document.getElementById("totalLosses").textContent = losses;
    document.getElementById("winRate").textContent = `${winRate}%`;
    document.getElementById("totalPoints").textContent =
        totalPoints.toLocaleString();

    document.getElementById("bestTime").textContent =
        bestTime !== null ? formatTime(bestTime) : "--:--";
}


// Keep the existing function name for other game modules.
// Actual records are saved by the database service.
function recordGameResult(result, elapsedSeconds, score) {
    if (!isLoggedIn()) {
        renderStats();
        return;
    }

    saveGameRecord(result, elapsedSeconds, score);
}


// Show the appropriate account state.
function renderStats() {
    const grid = document.querySelector(".stats-grid");
    const guestMessage = document.getElementById("statsGuestMessage");

    if (!grid || !guestMessage) return;

    if (!isLoggedIn()) {
        grid.style.display = "none";
        guestMessage.style.display = "block";
        return;
    }

    guestMessage.style.display = "none";
    grid.style.display = "grid";
}
