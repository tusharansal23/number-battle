// Buttons
submitButton.addEventListener("click", submitGuess);

resetButton.addEventListener("click", startGame);

difficultySelect.addEventListener("change", startGame);

// Mode selection
document.getElementById("soloMode").addEventListener("click", () => {
    document.getElementById("soloMode").classList.add("active");
});

document.getElementById("battleMode").addEventListener("click", () => {
    message.textContent = "1v1 Battle is coming soon!";
});

// Button interaction sounds
submitButton.addEventListener("click", () => playSound("click"));
resetButton.addEventListener("click", () => playSound("click"));
difficultySelect.addEventListener("click", () => playSound("click"));
