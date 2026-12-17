// Rewarded ad integration placeholder

async function requestRewardedAd() {
    if (
        !window.portalAds ||
        typeof window.portalAds.showRewardedAd !== "function"
    ) {
        return false;
    }

    try {
        return await window.portalAds.showRewardedAd();
    } catch (error) {
        console.error("Rewarded ad error:", error);
        return false;
    }
}

// Handle rewarded ad

async function handleRewardedAd() {
    const button = document.getElementById("watchAdBtn");
    const status = document.getElementById("adStatus");

    button.disabled = true;
    button.textContent = "LOADING AD...";

    status.textContent = "Checking advertisement availability...";

    const rewardEarned = await requestRewardedAd();

    if (rewardEarned === true) {
        playSound("reward");
        const numberDisplay = document.getElementById("revealedNumber");

        numberDisplay.textContent = secretNumber;
        numberDisplay.style.display = "block";

        button.style.display = "none";

        status.textContent = "🎉 Reward earned! Here is the secret number.";
        status.classList.add("success-status");
    } else {
        button.disabled = false;
        button.textContent = "📺 WATCH AN AD TO REVEAL";

        status.textContent =
            "No advertisement is available right now. Try again later.";
    }
}
