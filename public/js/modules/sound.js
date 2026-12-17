// NUMBER BATTLE SOUND EFFECTS MODULE

let audioContext;

function playSound(type) {
    try {
        if (!getGameSettings().sound) return;
        if (!audioContext) {
            audioContext = new (
                window.AudioContext ||
                window.webkitAudioContext
            )();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const sounds = {
            click: [500, 0.06],
            guess: [650, 0.35],
            win: [880, 0.35],
            loss: [220, 0.4],
            reward: [1100, 0.3]
        };

        const [frequency, duration] = sounds[type];

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(
            frequency,
            audioContext.currentTime
        );

        gain.gain.setValueAtTime(
            0.15,
            audioContext.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);

        // Extra notes for victory and reward
        if (type === "win" || type === "reward") {
            setTimeout(() => {
                playSound("guess");
            }, 150);
        }

    } catch (error) {
        console.log("Sound unavailable:", error);
    }
}
