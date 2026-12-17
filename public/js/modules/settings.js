// GAME SETTINGS SYSTEM
// =====================================

const soundToggle = document.getElementById("soundToggle");
const musicToggle = document.getElementById("musicToggle");
const musicVolume = document.getElementById("musicVolume");
const musicVolumeValue = document.getElementById("musicVolumeValue");
const animationToggle = document.getElementById("animationToggle");
const themeSelect = document.getElementById("themeSelect");
const resetProgressButton = document.getElementById("resetProgressButton");
const settingsMessage = document.getElementById("settingsMessage");

function getGameSettings() {
    try {
        return JSON.parse(localStorage.getItem("numberBattleSettings")) || {
            sound: true,
            music: false,
            musicVolume: 40,
            animations: true,
            theme: "dark"
        };
    } catch (error) {
        return {
            sound: true,
            music: false,
            animations: true,
            theme: "dark"
        };
    }
}

function saveGameSettings(settings) {
    localStorage.setItem("numberBattleSettings", JSON.stringify(settings));
}

function applyGameSettings() {
    const settings = getGameSettings();

    musicVolume.value = settings.musicVolume ?? 40;
    musicVolumeValue.textContent = `${musicVolume.value}%`;
    soundToggle.checked = settings.sound;
    musicToggle.checked = settings.music;
    animationToggle.checked = settings.animations;
    themeSelect.value = settings.theme;

    document.body.classList.toggle(
        "light-theme",
        settings.theme === "light"
    );

    document.body.classList.toggle(
        "animations-disabled",
        !settings.animations
    );
}

function updateSetting(key, value) {
    const settings = getGameSettings();

    settings[key] = value;
    saveGameSettings(settings);

    if (key === "theme" || key === "animations") {
        applyGameSettings();
    }

    settingsMessage.textContent = "Settings saved successfully!";

    setTimeout(() => {
        settingsMessage.textContent = "";
    }, 2000);
}

// Sound effects
soundToggle.addEventListener("change", () => {
    updateSetting("sound", soundToggle.checked);
});

// Background music preference
musicToggle.addEventListener("change", () => {

    updateSetting("music", musicToggle.checked);

    if (musicToggle.checked) {
        startBackgroundMusic();
    } else {
        stopBackgroundMusic();
    }

});

musicVolume.addEventListener("input", () => {

    const volume = Number(musicVolume.value);

    musicVolumeValue.textContent = `${volume}%`;

    const settings = getGameSettings();
    settings.musicVolume = volume;

    saveGameSettings(settings);

    if (musicMasterGain && musicAudioContext) {
        musicMasterGain.gain.setTargetAtTime(
            volume / 100 * 0.25,
            musicAudioContext.currentTime,
            0.1
        );
    }

});

// Animations
animationToggle.addEventListener("change", () => {
    updateSetting("animations", animationToggle.checked);
});

// Theme selection
themeSelect.addEventListener("change", () => {
    updateSetting("theme", themeSelect.value);
});

// Reset game progress
resetProgressButton.addEventListener("click", () => {
    const confirmed = confirm(
        "Are you sure you want to reset your game progress?\n\n" +
        "This will delete:\n" +
        "• Game statistics\n" +
        "• Best score\n" +
        "• Leaderboard record\n" +
        "• Daily challenge streak\n" +
        "• Achievement badges\n\n" +
        "Your username and avatar will remain safe."
    );

    if (!confirmed) return;

    const progressKeys = [
        "numberBattleStats",
        "numberBattleBestScore",
        "numberBattleLeaderboard",
        "numberBattleDaily",
        "numberBattleAchievements"
    ];

    progressKeys.forEach(key => {
        localStorage.removeItem(key);
    });

    alert("Game progress has been reset!");

    location.reload();
});

// Apply saved settings when the game loads
applyGameSettings();

// Restore background music preference
if (getGameSettings().music) {
    musicToggle.checked = true;
    startBackgroundMusic();
}

// =====================================

// Mobile music volume control
const volumeToggleButton = document.getElementById("volumeToggleButton");
const musicVolumeDetails = document.querySelector(".music-volume-details");

volumeToggleButton.addEventListener("click", () => {
    const isExpanded =
        volumeToggleButton.getAttribute("aria-expanded") === "true";

    volumeToggleButton.setAttribute("aria-expanded", String(!isExpanded));
    musicVolumeDetails.classList.toggle("volume-expanded", !isExpanded);

    volumeToggleButton.textContent = isExpanded
        ? "🔊 Adjust Volume"
        : "🔊 Hide Volume";
});
