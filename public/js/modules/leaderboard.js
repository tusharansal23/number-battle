// =====================================
// GLOBAL LEADERBOARD
// =====================================

// Render leaderboard data received from the database.
function renderGlobalLeaderboard(leaderboard) {
    const leaderboardBody = document.getElementById("leaderboardBody");

    if (!leaderboardBody) return;

    if (!leaderboard || leaderboard.length === 0) {
        leaderboardBody.innerHTML = `
            <tr>
                <td colspan="7" class="leaderboard-empty">
                    No rankings yet. Play your first game!
                </td>
            </tr>
        `;
        return;
    }

    const currentUser = getCurrentUser();

    leaderboardBody.innerHTML = leaderboard.map((player, index) => {
        const rank = index + 1;

        let rankClass = "";
        if (rank === 1) rankClass = "gold";
        if (rank === 2) rankClass = "silver";
        if (rank === 3) rankClass = "bronze";

        const isCurrentPlayer = currentUser &&
            Number(player.user_id) === Number(currentUser.id);

        return `
            <tr class="${isCurrentPlayer ? "leaderboard-you" : ""}">
                <td>
                    <span class="leaderboard-rank ${rankClass}">
                        ${rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "#" + rank}
                    </span>
                </td>

                <td>
                    <div class="leaderboard-player">
                        <span class="leaderboard-avatar">🎮</span>
                        <span>
                            ${escapeLeaderboardText(player.username)}
                            ${isCurrentPlayer ? " (You)" : ""}
                        </span>
                    </div>
                </td>

                <td>${Number(player.games_played) || 0}</td>
                <td>${Number(player.wins) || 0}</td>
                <td>${Number(player.losses) || 0}</td>
                <td>${Number(player.win_rate) || 0}%</td>
                <td class="leaderboard-points">
                    ${(Number(player.total_points) || 0).toLocaleString()}
                </td>
            </tr>
        `;
    }).join("");
}


// Show leaderboard or guest message.
function renderLeaderboard() {
    const content = document.getElementById("leaderboardContent");
    const guestMessage = document.getElementById("leaderboardGuestMessage");

    if (!content || !guestMessage) return;

    if (!isLoggedIn()) {
        content.style.display = "none";
        guestMessage.style.display = "block";
        return;
    }

    content.style.display = "block";
    guestMessage.style.display = "none";

    loadGlobalLeaderboard();
}


// Prevent usernames from being interpreted as HTML.
function escapeLeaderboardText(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Maintain compatibility with existing game modules.
function updateLeaderboard() {
    renderLeaderboard();
}

// Initial display.
renderLeaderboard();
