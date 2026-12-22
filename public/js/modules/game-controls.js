// Buttons
submitButton.addEventListener("click", submitGuess);

resetButton.addEventListener("click", () => {
    // An active game is abandoned when NEW GAME is clicked.
    if (gameOver === false) {
        endGame("loss");
    }

    startGame();
});

difficultySelect.addEventListener("change", startGame);


// Button interaction sounds
submitButton.addEventListener("click", () => playSound("click"));
resetButton.addEventListener("click", () => playSound("click"));
difficultySelect.addEventListener("click", () => playSound("click"));
