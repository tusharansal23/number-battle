// NUMBER BATTLE PAGE NAVIGATION
// =====================================

(function initializePageNavigation() {

    const main = document.querySelector("main");

    if (!main) return;

    // Existing sections
    const gamePanel = main.querySelector(".game-panel");
    const difficultySelector = main.querySelector(".difficulty-selector");
    const gameModes = main.querySelector(".game-modes");
    const multiplayerLobby = main.querySelector("#multiplayerLobby");

    const statsPanel = document.querySelector(".stats-panel");
    const dailySection = main.querySelector(".daily-challenge-section");
    const achievementsSection = main.querySelector(".achievements-section");
    const leaderboardSection = main.querySelector(".leaderboard-section");
    const settingsSection = main.querySelector(".settings-section");
    const historySection = main.querySelector("#matchHistorySection");

    if (
        !gamePanel ||
        !difficultySelector ||
        !gameModes ||
        !multiplayerLobby ||
        !statsPanel ||
        !dailySection ||
        !achievementsSection ||
        !leaderboardSection ||
        !settingsSection ||
        !historySection
    ) {
        console.error("Navigation: Required sections not found.");
        return;
    }

    // Navigation bar
    const navigation = document.createElement("nav");
    navigation.className = "app-navigation";
    navigation.setAttribute("aria-label", "Main navigation");

    navigation.innerHTML = `
        <button class="nav-item active" data-page="home">
            <span>🎮</span><span>Home</span>
        </button>


        <button class="nav-item" data-page="stats">
            <span>📊</span><span>Stats</span>
        </button>

        <button class="nav-item" data-page="history">
            <span>📜</span><span>History</span>
        </button>

        <button class="nav-item" data-page="daily">
            <span>🎯</span><span>Daily</span>
        </button>

        <button class="nav-item" data-page="leaderboard">
            <span>🏆</span><span>Ranks</span>
        </button>

        <button class="nav-item" data-page="achievements">
            <span>🏅</span><span>Badges</span>
        </button>

        <button class="nav-item" data-page="settings">
            <span>⚙️</span><span>Settings</span>
        </button>
    `;

    // Create page containers
    const pageNames = [
        "home",
        "play",
        "stats",
        "history",
        "daily",
        "leaderboard",
        "achievements",
        "settings"
    ];

    const pages = {};

    pageNames.forEach(name => {
        const page = document.createElement("section");
        page.className = "page-view";
        page.id = `${name}Page`;
        page.hidden = true;

        pages[name] = page;
    });

    // Home screen
    const homeContent = document.createElement("section");
    homeContent.className = "home-screen";

    homeContent.innerHTML = `
        <div class="home-screen-content">
            <span class="section-tag">WELCOME TO NUMBER BATTLE</span>
            <h1>🎮 Ready for Battle?</h1>
            <p>Select your difficulty and test your number-cracking skills.</p>

            <div class="online-players">
                <span class="online-indicator"></span>
                <span id="onlinePlayersCount">0</span>
                <span>PLAYERS ONLINE</span>
            </div>
        </div>
    `;


    // Selected game mode
    let selectedGameMode = "solo";

    gameModes.addEventListener("click", event => {
        const selectedButton = event.target.closest(".mode-card");

        if (!selectedButton) return;

        selectedGameMode = selectedButton.id === "battleMode"
            ? "battle"
            : "solo";

        gameModes.querySelectorAll(".mode-card").forEach(button => {
            button.classList.toggle("active", button === selectedButton);
        });

        difficultySelector.hidden = selectedGameMode !== "solo";
    });

    const startButton = document.createElement("button");
    startButton.id = "startGameButton";
    startButton.className = "start-game-button";
    startButton.textContent = "START GAME →";

    homeContent.append(gameModes, difficultySelector, startButton);
    pages.home.append(homeContent);

    // Move existing sections into their pages
    pages.play.append(gamePanel, multiplayerLobby);
    pages.stats.append(statsPanel);
    pages.history.append(historySection);
    pages.daily.append(dailySection);
    pages.leaderboard.append(leaderboardSection);
    pages.achievements.append(achievementsSection);
    pages.settings.append(settingsSection);

    // Show selected page
    function showPage(pageName) {

        if (!pages[pageName]) return;

        Object.entries(pages).forEach(([name, page]) => {
            const active = name === pageName;

            page.hidden = !active;
            page.classList.toggle("active", active);
        });

        navigation.querySelectorAll(".nav-item").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.page === pageName
            );
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // Expose page navigation for other game features
    window.showGamePage = showPage;

    // Start game button
    startButton.addEventListener("click", () => {

        if (selectedGameMode === "solo") {
            gamePanel.hidden = false;
            multiplayerLobby.hidden = true;

            startGame();

        } else {
            gamePanel.hidden = true;
            multiplayerLobby.hidden = false;

            const message = document.getElementById("multiplayerMessage");

            if (message) {
                message.textContent = "Connecting to multiplayer server...";
            }

            window.multiplayerSocket.connect();
        }

        showPage("play");
    });

    // Navigation clicks
    navigation.addEventListener("click", event => {

        const button = event.target.closest(".nav-item");

        if (!button) return;

        showPage(button.dataset.page);
    });

    // Rebuild main content
    main.replaceChildren(
        navigation,
        ...Object.values(pages)
    );

    // Initial screen
    showPage("home");

    console.log("Number Battle navigation initialized!");

})();
