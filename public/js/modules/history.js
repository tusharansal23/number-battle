// =====================================
// MATCH HISTORY
// =====================================

function saveMatchHistory(result, elapsedSeconds, score) {
    let history = [];

    try {
        history = JSON.parse(
            localStorage.getItem("numberBattleMatchHistory")
        ) || [];
    } catch (error) {
        history = [];
    }

    const match = {
        id: Date.now(),
        date: new Date().toISOString(),
        difficulty: currentDifficulty,
        result: result,
        attempts: attempts,
        maxAttempts: maxAttempts,
        duration: elapsedSeconds,
        score: score,
        dailyChallenge: isDailyChallenge
    };

    history.unshift(match);

    // Keep only the latest 100 matches
    history = history.slice(0, 100);

    localStorage.setItem(
        "numberBattleMatchHistory",
        JSON.stringify(history)
    );

    renderMatchHistory();
}

// Render match history
function renderMatchHistory(filter = "all") {

    const historyList = document.getElementById("matchHistoryList");

    if (!historyList) return;

    let history = [];

    try {
        history = JSON.parse(
            localStorage.getItem("numberBattleMatchHistory")
        ) || [];
    } catch (error) {
        history = [];
    }

    if (filter !== "all") {
        history = history.filter(match => match.result === filter);
    }

    if (history.length === 0) {
        historyList.innerHTML = `
            <div class="history-empty">
                <span>🎮</span>
                <h3>No matches found</h3>
                <p>Completed games will appear here.</p>
            </div>
        `;
        return;
    }

    historyList.innerHTML = history.map(match => {

        const date = new Date(match.date).toLocaleString();

        const resultClass = match.result === "win" ? "history-win" : "history-loss";

        const resultLabel = match.result === "win" ? "VICTORY" : "DEFEAT";

        return `
            <div class="history-match ${resultClass}">
                <div class="history-match-result">
                    <strong>${resultLabel}</strong>
                    <span>${date}</span>
                </div>

                <div class="history-match-details">
                    <span>🎯 ${escapeLeaderboardText(match.difficulty)}</span>
                    <span>⚡ ${match.attempts}/${match.maxAttempts} Attempts</span>
                    <span>⏱️ ${formatTime(match.duration)}</span>
                    <span>⭐ ${Number(match.score).toLocaleString()} Points</span>
                </div>

                ${match.dailyChallenge ? '<span class="history-daily-badge">DAILY CHALLENGE</span>' : ''}
            </div>
        `;

    }).join("");
}

// History filter buttons
document.querySelectorAll(".history-filter").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".history-filter").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        renderMatchHistory(button.dataset.filter);

    });

});

// Clear match history
document.getElementById("clearHistoryButton").addEventListener("click", () => {

    const confirmed = confirm("Are you sure you want to delete all match history?");

    if (!confirmed) return;

    localStorage.removeItem("numberBattleMatchHistory");

    renderMatchHistory();

});

// Initial history display
renderMatchHistory();
