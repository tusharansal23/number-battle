function getPlayerStats() {
    const savedStats = localStorage.getItem("numberBattleStats");

    if (savedStats) {
        try {
            return JSON.parse(savedStats);
        } catch (error) {
            console.error("Could not load player statistics:", error);
        }
    }

    return {
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        totalPoints: 0,
        bestTime: null
    };
}

// Display player statistics
function renderStats() {
    const stats = getPlayerStats();

    const winRate = stats.gamesPlayed > 0
        ? Math.round((stats.wins / stats.gamesPlayed) * 100)
        : 0;

    document.getElementById("gamesPlayed").textContent =
        stats.gamesPlayed;

    document.getElementById("totalWins").textContent =
        stats.wins;

    document.getElementById("totalLosses").textContent =
        stats.losses;

    document.getElementById("winRate").textContent =
        `${winRate}%`;

    document.getElementById("totalPoints").textContent =
        stats.totalPoints.toLocaleString();

    document.getElementById("bestTime").textContent =
        stats.bestTime !== null
            ? formatTime(stats.bestTime)
            : "--:--";
}

function recordGameResult(result, elapsedSeconds, score) {
    const stats = getPlayerStats();

    stats.gamesPlayed++;

    if (result === "win") {
        stats.wins++;
        stats.totalPoints += score;

        if (
            stats.bestTime === null ||
            elapsedSeconds < stats.bestTime
        ) {
            stats.bestTime = elapsedSeconds;
        }
    } else {
        stats.losses++;
    }

    localStorage.setItem(
        "numberBattleStats",
        JSON.stringify(stats)
    );

    renderStats();
}

