// ACHIEVEMENTS SYSTEM
// =====================================

const achievementDefinitions = [
    {
        id: "first_victory",
        title: "First Victory",
        description: "Win your first game.",
        icon: "🏆",
        reward: 100,
        condition: stats => stats.wins >= 1
    },
    {
        id: "sharp_mind",
        title: "Sharp Mind",
        description: "Win 5 games.",
        icon: "🧠",
        reward: 250,
        condition: stats => stats.wins >= 5
    },
    {
        id: "unstoppable",
        title: "Unstoppable",
        description: "Win 10 games.",
        icon: "🔥",
        reward: 500,
        condition: stats => stats.wins >= 10
    },
    {
        id: "speed_demon",
        title: "Speed Demon",
        description: "Win a game in under 30 seconds.",
        icon: "⚡",
        reward: 300,
        condition: stats => stats.bestTime !== null && stats.bestTime < 30
    },
    {
        id: "daily_warrior",
        title: "Daily Warrior",
        description: "Complete 7 daily challenges in a row.",
        icon: "📅",
        reward: 700,
        condition: () => getDailyData().streak >= 7
    },
    {
        id: "high_scorer",
        title: "High Scorer",
        description: "Reach 5,000 total points.",
        icon: "💎",
        reward: 500,
        condition: stats => stats.totalPoints >= 5000
    }
];

function getUnlockedAchievements() {
    try {
        return JSON.parse(
            localStorage.getItem("numberBattleAchievements")
        ) || [];
    } catch (error) {
        console.error("Could not load achievements:", error);
        return [];
    }
}

function saveUnlockedAchievements(achievements) {
    localStorage.setItem(
        "numberBattleAchievements",
        JSON.stringify(achievements)
    );
}

function renderAchievements() {
    const grid = document.getElementById("achievementGrid");
    if (!grid) return;

    const unlocked = getUnlockedAchievements();

    document.getElementById("achievementCount").textContent =
        `${unlocked.length}/${achievementDefinitions.length}`;

    grid.innerHTML = achievementDefinitions.map(achievement => {
        const isUnlocked = unlocked.includes(achievement.id);

        return `
            <div class="achievement-card ${isUnlocked ? "unlocked" : ""}">
                <div class="achievement-icon">${achievement.icon}</div>

                <h3>${achievement.title}</h3>

                <p>${achievement.description}</p>

                <div class="achievement-reward">
                    +${achievement.reward} Points
                </div>

                <span class="achievement-status">
                    ${isUnlocked ? "✓ UNLOCKED" : "🔒 LOCKED"}
                </span>
            </div>
        `;
    }).join("");
}

function checkAchievements() {
    const stats = getPlayerStats();
    const unlocked = getUnlockedAchievements();

    let newlyUnlocked = [];

    achievementDefinitions.forEach(achievement => {
        if (
            !unlocked.includes(achievement.id) &&
            achievement.condition(stats)
        ) {
            unlocked.push(achievement.id);
            newlyUnlocked.push(achievement);

            // Award points only once
            stats.totalPoints += achievement.reward;
        }
    });

    if (newlyUnlocked.length > 0) {
        saveUnlockedAchievements(unlocked);

        localStorage.setItem(
            "numberBattleStats",
            JSON.stringify(stats)
        );

        renderStats();
        updateLeaderboard();

        newlyUnlocked.forEach(achievement => {
            alert(
                `🏅 Achievement Unlocked!\n\n` +
                `${achievement.icon} ${achievement.title}\n` +
                `${achievement.description}\n\n` +
                `Reward: +${achievement.reward} Points`
            );
        });
    }

    renderAchievements();
}

// Initial display and check

