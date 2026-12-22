// PLAYER PROFILE SYSTEM
// =====================================

const profileButton = document.getElementById("profileButton");
const profileEditor = document.getElementById("profileEditor");

const playerNameDisplay = document.getElementById("playerName");
const playerAvatarDisplay = document.getElementById("playerAvatar");

const usernameInput = document.getElementById("usernameInput");
const avatarOptions = document.getElementById("avatarOptions");

const saveProfileButton = document.getElementById("saveProfile");
const closeProfileButton = document.getElementById("closeProfile");

const profileMessage = document.getElementById("profileMessage");
const guestAuthPanel = document.getElementById("guestAuthPanel");
const authenticatedProfile = document.getElementById("authenticatedProfile");
const accountEmail = document.getElementById("accountEmail");
const profileEditorTitle = document.getElementById("profileEditorTitle");

let selectedAvatar = "👤";

// Load saved profile information
function getPlayerProfile() {
    try {
        const savedProfile = JSON.parse(
            localStorage.getItem("numberBattleProfile") || "{}"
        );

        const user = getCurrentUser();

        return {
            username: user ? user.username : (savedProfile.username || "Guest Player"),
            avatar: savedProfile.avatar || "👤"
        };
    } catch (error) {
        console.error("Could not load profile:", error);

        return {
            username: getCurrentUser()?.username || "Guest Player",
            avatar: "👤"
        };
    }
}

// Display player profile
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
    const user = getCurrentUser();
    const profile = getPlayerProfile();

    renderPlayerProfile();

    if (user) {
        guestAuthPanel.hidden = true;
        authenticatedProfile.hidden = false;

        profileEditorTitle.textContent = "Your Profile";
        usernameInput.value = user.username;
        accountEmail.textContent = user.email;

        profileMessage.textContent = "";
    } else {
        guestAuthPanel.hidden = false;
        authenticatedProfile.hidden = true;

        profileEditorTitle.textContent = "Login or Register";
    }

    profileEditor.hidden = false;
}

// Close profile editor
function closeProfileEditor() {
    profileEditor.hidden = true;

    if (profileMessage) {
        profileMessage.textContent = "";
    }
}

// Select avatar
avatarOptions.addEventListener("click", event => {
    const option = event.target.closest(".avatar-option");

    if (!option) return;

    selectedAvatar = option.dataset.avatar;

    document.querySelectorAll(".avatar-option").forEach(button => {
        button.classList.toggle(
            "selected",
            button === option
        );
    });
});

// Save authenticated user's avatar
function savePlayerProfile() {
    if (!isLoggedIn()) return;

    const profile = {
        username: getCurrentUser().username,
        avatar: selectedAvatar
    };

    localStorage.setItem(
        "numberBattleProfile",
        JSON.stringify(profile)
    );

    renderPlayerProfile();

    profileMessage.textContent = "Avatar updated successfully!";

    renderLeaderboard();
}

// Refresh profile after login or logout
function refreshPlayerProfile() {
    renderPlayerProfile();

    if (!profileEditor.hidden) {
        openProfileEditor();
    }
}

// Event listeners
profileButton.addEventListener("click", openProfileEditor);
saveProfileButton.addEventListener("click", savePlayerProfile);
closeProfileButton.addEventListener("click", closeProfileEditor);

// Close editor with Escape
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !profileEditor.hidden) {
        closeProfileEditor();
    }
});

// Initial setup
renderPlayerProfile();
