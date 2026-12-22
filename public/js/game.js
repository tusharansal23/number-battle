
const digitContainer = document.getElementById("digitInputs");
const difficultySelect = document.getElementById("difficulty");

const submitButton = document.getElementById("submitGuess");
const resetButton = document.getElementById("resetGame");

const message = document.getElementById("message");
const attemptsDisplay = document.getElementById("attempts");
const remainingDisplay = document.getElementById("remaining");
const timerDisplay = document.getElementById("timer");
const scoreDisplay = document.getElementById("score");
const bestScoreDisplay = document.getElementById("bestScore");

const historyList = document.getElementById("historyList");
const historyCount = document.getElementById("historyCount");

// Escape text before inserting it into HTML
function escapeLeaderboardText(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

const difficultySettings = {
    easy: {
        digits: 4,
        attempts: 15,
        multiplier: 1
    },
    normal: {
        digits: 4,
        attempts: 10,
        multiplier: 1.5
    },
    hard: {
        digits: 5,
        attempts: 10,
        multiplier: 2
    }
};

let digitInputs = [];
let secretNumber;
let attempts;
let maxAttempts;
let gameOver;
let startTime;
let timerInterval;
let currentScore = 0;
let currentDifficulty;
let currentSettings;

// Create result panel
const resultPanel = document.createElement("div");
resultPanel.className = "result-panel";
resultPanel.style.display = "none";

document.querySelector(".challenge-area")
    .insertAdjacentElement("afterend", resultPanel);


// Player statistics panel
const statsPanel = document.createElement("section");
statsPanel.className = "stats-panel";

statsPanel.innerHTML = `
    <h2>📊 PLAYER STATISTICS</h2>

    <p class="guest-record-message" id="statsGuestMessage">
        Login or register to save your game records and view your statistics.
        <button type="button" onclick="openProfileEditor()">Login / Register</button>
    </p>

    <div class="stats-grid">
        <div class="stat-box">
            <strong id="gamesPlayed">0</strong>
            <span>GAMES PLAYED</span>
        </div>

        <div class="stat-box">
            <strong id="totalWins">0</strong>
            <span>WINS</span>
        </div>

        <div class="stat-box">
            <strong id="totalLosses">0</strong>
            <span>LOSSES</span>
        </div>

        <div class="stat-box">
            <strong id="winRate">0%</strong>
            <span>WIN RATE</span>
        </div>

        <div class="stat-box">
            <strong id="totalPoints">0</strong>
            <span>TOTAL POINTS</span>
        </div>

        <div class="stat-box">
            <strong id="bestTime">--:--</strong>
            <span>BEST TIME</span>
        </div>
    </div>
`;

document.querySelector(".challenge-area")
    .insertAdjacentElement("beforebegin", statsPanel);

// Statistics panel styling
const statsStyle = document.createElement("style");

statsStyle.textContent = `
    .stats-panel {
        background: #101a2a;
        border: 1px solid rgba(19, 201, 177, 0.2);
        border-radius: 16px;
        padding: 22px;
        margin: 25px 0;
    }

    .stats-panel h2 {
        color: #13c9b1;
        font-size: 17px;
        margin: 0 0 18px;
        letter-spacing: 1px;
    }

    .stats-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
    }

    .stat-box {
        background: #080e19;
        border-radius: 10px;
        padding: 16px 8px;
        text-align: center;
        border: 1px solid rgba(255,255,255,0.06);
    }

    .stat-box strong {
        display: block;
        color: #13c9b1;
        font-size: 23px;
        margin-bottom: 7px;
    }

    .stat-box span {
        color: #8b9bb0;
        font-size: 10px;
        letter-spacing: 0.7px;
    }

    @media (max-width: 500px) {
        .stats-grid {
            grid-template-columns: repeat(2, 1fr);
        }
    }
`;

document.head.appendChild(statsStyle);



// Generate a random number with unique digits
// Timer

// Load saved player statistics

// Display player statistics

// Format seconds into MM:SS
function formatTime(seconds) {
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    const remainingSeconds = String(seconds % 60).padStart(2, "0");

    return `${minutes}:${remainingSeconds}`;
}

// Record completed game



// Add guess to history




// Submit guess

// Start or restart game




// =====================================
// =====================================


// =====================================


// =====================================
// =====================================


// Initial setup
// Initial setup

updateBestScore();
renderStats();