// NUMBER BATTLE BACKGROUND MUSIC MODULE

let musicAudioContext = null;
let musicMasterGain = null;
let musicOscillators = [];
let musicInterval = null;

let musicNotes = [
    261.63, 329.63, 392.00, 329.63,
    293.66, 349.23, 440.00, 349.23,
    261.63, 329.63, 392.00, 523.25,
    392.00, 329.63, 293.66, 261.63
];

let musicNoteIndex = 0;

function startBackgroundMusic() {

    if (musicAudioContext) {
        if (musicAudioContext.state === "suspended") {
            musicAudioContext.resume();
        }

        if (musicMasterGain) {
            musicMasterGain.gain.cancelScheduledValues(
                musicAudioContext.currentTime
            );

            musicMasterGain.gain.setTargetAtTime(
                (Number(getGameSettings().musicVolume ?? 40) / 100) * 0.25,
                musicAudioContext.currentTime,
                0.5
            );
        }

        return;
    }

    musicAudioContext = new (
        window.AudioContext || window.webkitAudioContext
    )();

    musicMasterGain = musicAudioContext.createGain();

    musicMasterGain.gain.value = 0;

    musicMasterGain.connect(musicAudioContext.destination);

    musicMasterGain.gain.setTargetAtTime(
        (Number(getGameSettings().musicVolume ?? 40) / 100) * 0.25,
        musicAudioContext.currentTime,
        0.5
    );

    // Ambient background oscillator
    const bass = musicAudioContext.createOscillator();
    const bassGain = musicAudioContext.createGain();

    bass.type = "sine";
    bass.frequency.value = 65.41;

    bassGain.gain.value = 0.4;

    bass.connect(bassGain);
    bassGain.connect(musicMasterGain);

    bass.start();

    musicOscillators.push(bass);

    // Background melody
    playNextMusicNote();

    musicInterval = setInterval(() => {
        if (
            musicAudioContext &&
            musicAudioContext.state === "running"
        ) {
            playNextMusicNote();
        }
    }, 650);
}

function playNextMusicNote() {

    if (!musicAudioContext || !musicMasterGain) return;

    const oscillator = musicAudioContext.createOscillator();
    const noteGain = musicAudioContext.createGain();

    oscillator.type = "sine";

    oscillator.frequency.value =
        musicNotes[musicNoteIndex];

    noteGain.gain.setValueAtTime(
        0,
        musicAudioContext.currentTime
    );

    noteGain.gain.linearRampToValueAtTime(
        0.35,
        musicAudioContext.currentTime + 0.15
    );

    noteGain.gain.exponentialRampToValueAtTime(
        0.001,
        musicAudioContext.currentTime + 0.6
    );

    oscillator.connect(noteGain);
    noteGain.connect(musicMasterGain);

    oscillator.start();
    oscillator.stop(musicAudioContext.currentTime + 0.65);

    musicNoteIndex = (musicNoteIndex + 1) % musicNotes.length;
}

function stopBackgroundMusic() {

    if (!musicAudioContext || !musicMasterGain) return;

    const contextToClose = musicAudioContext;
    const gainToStop = musicMasterGain;

    // Prevent another function from using the closing context
    musicAudioContext = null;
    musicMasterGain = null;

    clearInterval(musicInterval);
    musicInterval = null;

    gainToStop.gain.cancelScheduledValues(
        contextToClose.currentTime
    );

    gainToStop.gain.setTargetAtTime(
        0,
        contextToClose.currentTime,
        0.15
    );

    setTimeout(async () => {

        musicOscillators.forEach(oscillator => {
            try {
                oscillator.stop();
            } catch (error) {}
        });

        musicOscillators = [];

        try {
            if (contextToClose.state !== "closed") {
                await contextToClose.close();
            }
        } catch (error) {
            console.warn("Music context cleanup:", error.message);
        }

        musicNoteIndex = 0;

    }, 800);
}

