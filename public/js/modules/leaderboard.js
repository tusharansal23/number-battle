// LEADERBOARD SYSTEM
// =====================================

function getLeaderboard() {
    try {
        return JSON.parse(localStorage.getItem("numberBattleLeaderboard")) || [];
    } catch (error) {
        console.error("Could not load leaderboard:", error);
        return [];
    }
}

function saveLeaderboard(leaderboard) {
    localStorage.setItem(
        "numberBattleLeaderboard",
        JSON.stringify(leaderboard)
    );
}

function updateLeaderboard() {
    const profile = getPlayerProfile();
    const stats = getPlayerStats();

    const leaderboard = getLeaderboard();

    // Find the current player
    let player = leaderboard.find(
        entry => entry.username === profile.username
    );

    if (!player) {
        player = {
            username: profile.username,
            avatar: profile.avatar,
            gamesPlayed: 0,
            wins: 0,
            winRate: 0,
            totalPoints: 0
        };

        leaderboard.push(player);
    }

    // Update player information
    player.avatar = profile.avatar;
    player.gamesPlayed = stats.gamesPlayed;
    player.wins = stats.wins;
    player.winRate = stats.gamesPlayed > 0
        ? Math.round((stats.wins / stats.gamesPlayed) * 100)
        : 0;

    player.totalPoints = stats.totalPoints;

    // Sort by total points
    leaderboard.sort((a, b) => b.totalPoints - a.totalPoints);

    // Keep the top 10 players
    saveLeaderboard(leaderboard);

    renderLeaderboard();
}

function renderLeaderboard() {
    const leaderboardBody = document.getElementById("leaderboardBody");

    if (!leaderboardBody) return;

    const leaderboard = getLeaderboard()
        .sort((a, b) => b.totalPoints - a.totalPoints)
        .slice(0, 10);

    if (leaderboard.length === 0) {
        leaderboardBody.innerHTML = `
            <tr>
                <td colspan="6" class="leaderboard-empty">
                    No rankings yet. Play your first game!
                </td>
            </tr>
        `;
        return;
    }

    const currentProfile = getPlayerProfile();

    leaderboardBody.innerHTML = leaderboard.map((player, index) => {
        const rank = index + 1;

        let rankClass = "";

        if (rank === 1) rankClass = "gold";
        if (rank === 2) rankClass = "silver";
        if (rank === 3) rankClass = "bronze";

        const isCurrentPlayer =
            player.username === currentProfile.username;

        return `
            <tr class="${isCurrentPlayer ? "leaderboard-you" : ""}">
                <td>
                    <span class="leaderboard-rank ${rankClass}">
                        ${rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "#" + rank}
                    </span>
                </td>

                <td>
                    <div class="leaderboard-player">
                        <span class="leaderboard-avatar">${player.avatar}</span>
                        <span>
                            ${escapeLeaderboardText(player.username)}
                            ${isCurrentPlayer ? " (You)" : ""}
                        </span>
                    </div>
                </td>

                <td>${player.gamesPlayed}</td>
                <td>${player.wins}</td>
                <td>${player.winRate}%</td>
                <td class="leaderboard-points">
                    ${player.totalPoints.toLocaleString()}
                </td>
            </tr>
        `;
    }).join("");
}

// Prevent usernames from being interpreted as HTML
function escapeLeaderboardText(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Initial leaderboard display
updateLeaderboard();
