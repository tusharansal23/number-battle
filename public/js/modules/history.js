// =====================================
// ACCOUNT MATCH HISTORY
// =====================================

let currentHistoryFilter = "all";

// Called after a game ends.
// Database insertion is handled only by recordGameResult().
function saveMatchHistory() {
    if (isLoggedIn()) {
        loadAccountHistory(currentHistoryFilter);
    }
}


// Render history received from the database.
function renderAccountHistory(history, filter = "all") {
    const historyList = document.getElementById("matchHistoryList");

    if (!historyList) return;

    const filteredHistory = filter === "all"
        ? history
        : history.filter(match => match.result === filter);

    if (filteredHistory.length === 0) {
        historyList.innerHTML = `
            <div class="history-empty">
                <span>🎮</span>
                <h3>No matches found</h3>
                <p>Completed games will appear here.</p>
            </div>
        `;
        return;
    }

    historyList.innerHTML = filteredHistory.map(match => {
        const date = new Date(match.created_at).toLocaleString();

        const resultClass = match.result === "win"
            ? "history-win"
            : "history-loss";

        const resultLabel = match.result === "win"
            ? "VICTORY"
            : "DEFEAT";

        return `
            <div class="history-match ${resultClass}">
                <div class="history-match-result">
                    <strong>${resultLabel}</strong>
                    <span>${date}</span>
                </div>

                <div class="history-match-details">
                    <span>🎯 ${escapeLeaderboardText(match.difficulty || "Unknown")}</span>
                    <span>⚡ ${match.attempts}/${match.max_attempts} Attempts</span>
                    <span>⏱️ ${formatTime(Number(match.duration_seconds))}</span>
                    <span>⭐ ${Number(match.score).toLocaleString()} Points</span>
                </div>

                ${match.daily_challenge
                    ? '<span class="history-daily-badge">DAILY CHALLENGE</span>'
                    : ''}
            </div>
        `;
    }).join("");
}


// Show the appropriate account state.
function renderMatchHistory(filter = currentHistoryFilter) {
    currentHistoryFilter = filter;

    const content = document.getElementById("historyContent");
    const guestMessage = document.getElementById("historyGuestMessage");
    const clearButton = document.getElementById("clearHistoryButton");

    if (!content || !guestMessage) return;

    if (!isLoggedIn()) {
        content.style.display = "none";
        guestMessage.style.display = "block";

        if (clearButton) clearButton.style.display = "none";
        return;
    }

    content.style.display = "block";
    guestMessage.style.display = "none";

    // Clear History will be connected to a database endpoint later.
    if (clearButton) clearButton.style.display = "none";

    loadAccountHistory(currentHistoryFilter);
}


// History filter buttons.
document.querySelectorAll(".history-filter").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".history-filter").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        renderMatchHistory(button.dataset.filter);
    });
});


// Initial display.
renderMatchHistory();
