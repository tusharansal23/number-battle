// PLAYER PROFILE SYSTEM
// =====================================

const profileButton = document.getElementById("profileButton");
const profileEditor = document.getElementById("profileEditor");

const playerNameDisplay = document.getElementById("playerName");
const playerAvatarDisplay = document.getElementById("playerAvatar");

const usernameInput = document.getElementById("usernameInput");
const avatarOptions = document.getElementById("avatarOptions");

const saveProfileButton = document.getElementById("saveProfile");
const cancelProfileButton = document.getElementById("cancelProfile");
const closeProfileButton = document.getElementById("closeProfile");

const profileMessage = document.getElementById("profileMessage");

let selectedAvatar = "👤";

// Load saved profile
function getPlayerProfile() {
    try {
        const savedProfile = localStorage.getItem("numberBattleProfile");

        if (savedProfile) {
            const profile = JSON.parse(savedProfile);

            return {
                username: profile.username || "Guest Player",
                avatar: profile.avatar || "👤"
            };
        }
    } catch (error) {
        console.error("Could not load profile:", error);
    }

    return {
        username: "Guest Player",
        avatar: "👤"
    };
}

// Display profile
function renderPlayerProfile() {
    const profile = getPlayerProfile();

    playerNameDisplay.textContent = profile.username;
    playerAvatarDisplay.textContent = profile.avatar;

    selectedAvatar = profile.avatar;

    document.querySelectorAll(".avatar-option").forEach(option => {
        option.classList.toggle(
            "selected",
            option.dataset.avatar === selectedAvatar
        );
    });
}

// Open profile editor
function openProfileEditor() {
    const profile = getPlayerProfile();

    usernameInput.value = profile.username;
    selectedAvatar = profile.avatar;

    profileMessage.textContent = "";

    renderPlayerProfile();

    profileEditor.hidden = false;

    usernameInput.focus();
}

// Close profile editor
function closeProfileEditor() {
    profileEditor.hidden = true;
    profileMessage.textContent = "";
}

// Select avatar
avatarOptions.addEventListener("click", event => {
    const option = event.target.closest(".avatar-option");

    if (!option) return;

    selectedAvatar = option.dataset.avatar;

    document.querySelectorAll(".avatar-option").forEach(button => {
        button.classList.remove("selected");
    });

    option.classList.add("selected");
});

// Save profile
function savePlayerProfile() {
    const username = usernameInput.value.trim();
    const previousProfile = getPlayerProfile();

    if (username.length < 3) {
        profileMessage.textContent =
            "Username must contain at least 3 characters.";
        return;
    }

    if (username.length > 16) {
        profileMessage.textContent =
            "Username cannot exceed 16 characters.";
        return;
    }

    // Check whether another leaderboard player uses this username
    const leaderboard = JSON.parse(
        localStorage.getItem("numberBattleLeaderboard") || "[]"
    );

    const usernameExists = leaderboard.some(
        entry =>
            entry.username.toLowerCase() === username.toLowerCase() &&
            entry.username !== previousProfile.username
    );

    if (usernameExists) {
        profileMessage.textContent =
            "This username is already used on the leaderboard.";
        return;
    }

    // Update the existing leaderboard entry
    const existingPlayer = leaderboard.find(
        entry => entry.username === previousProfile.username
    );

    if (existingPlayer) {
        existingPlayer.username = username;
        existingPlayer.avatar = selectedAvatar;

        localStorage.setItem(
            "numberBattleLeaderboard",
            JSON.stringify(leaderboard)
        );
    }

    // Save the new profile
    const profile = {
        username: username,
        avatar: selectedAvatar
    };

    localStorage.setItem(
        "numberBattleProfile",
        JSON.stringify(profile)
    );

    renderPlayerProfile();
    renderLeaderboard();
    closeProfileEditor();
}

// Event listeners
profileButton.addEventListener("click", openProfileEditor);

saveProfileButton.addEventListener("click", savePlayerProfile);

cancelProfileButton.addEventListener("click", closeProfileEditor);

closeProfileButton.addEventListener("click", closeProfileEditor);

// Save profile using Enter key
usernameInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        savePlayerProfile();
    }

    if (event.key === "Escape") {
        closeProfileEditor();
    }
});

// Initial profile setup
renderPlayerProfile();

