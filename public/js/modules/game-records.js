// =====================================
// ACCOUNT GAME RECORDS
// =====================================

// Save a completed game to the database.
async function saveGameRecord(result, elapsedSeconds, score) {
    if (!isLoggedIn()) return;

    const record = {
        result,
        score: result === "win" ? score : 0,
        durationSeconds: elapsedSeconds,
        difficulty: currentDifficulty,
        attempts,
        maxAttempts,
        dailyChallenge: Boolean(isDailyChallenge)
    };

    try {
        await API.post("/api/game-records", record);
        await refreshAccountRecords();
    } catch (error) {
        console.error("Could not save game record:", error);
    }
}


// Load account statistics.
async function loadAccountStats() {
    if (!isLoggedIn()) return;

    try {
        const response = await API.get("/api/game-records/stats");
        renderAccountStats(response.stats);
    } catch (error) {
        console.error("Could not load account stats:", error);
    }
}


// Load match history.
async function loadAccountHistory(filter = "all") {
    if (!isLoggedIn()) return;

    try {
        const response = await API.get("/api/game-records/history");
        renderAccountHistory(response.history, filter);
    } catch (error) {
        console.error("Could not load account history:", error);
    }
}


// Load global leaderboard.
async function loadGlobalLeaderboard() {
    if (!isLoggedIn()) return;

    try {
        const response = await API.get("/api/game-records/leaderboard");
        renderGlobalLeaderboard(response.leaderboard);
    } catch (error) {
        console.error("Could not load leaderboard:", error);
    }
}


// Refresh all account record sections.
async function refreshAccountRecords() {
    if (!isLoggedIn()) {
        showGuestRecordStates();
        return;
    }

    // Show account sections instead of guest messages.
    renderStats();
    renderMatchHistory();
    renderLeaderboard();

    // Load account statistics.
    await loadAccountStats();
}


// Show login messages to guests.
function showGuestRecordStates() {
    renderStats();
    renderMatchHistory();
    renderLeaderboard();
}
