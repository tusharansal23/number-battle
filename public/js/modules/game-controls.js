// Buttons
submitButton.addEventListener("click", submitGuess);

resetButton.addEventListener("click", startGame);

difficultySelect.addEventListener("change", startGame);


// Button interaction sounds
submitButton.addEventListener("click", () => playSound("click"));
resetButton.addEventListener("click", () => playSound("click"));
difficultySelect.addEventListener("click", () => playSound("click"));
