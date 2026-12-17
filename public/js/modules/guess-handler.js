function submitGuess() {
    if (gameOver) return;

    const guess = digitInputs.map(input => input.value).join("");

    if (guess.length !== currentSettings.digits || !/^\d+$/.test(guess)) {
        message.textContent = `Please enter all ${currentSettings.digits} digits.`;
        return;
    }

    if (guess[0] === "0") {
        message.textContent = "The first digit cannot be zero.";
        return;
    }

    if (new Set(guess).size !== currentSettings.digits) {
        message.textContent = "All digits must be unique.";
        return;
    }

    const { bulls, cows } = calculateResult(guess, secretNumber);

    attempts++;
    playSound("guess");

    attemptsDisplay.textContent = attempts;
    remainingDisplay.textContent = maxAttempts - attempts;

    addHistory(guess, bulls, cows);
    historyCount.textContent = `${attempts} GUESSES`;

    if (bulls === currentSettings.digits) {
        message.textContent = "🎉 You cracked the code!";
        endGame("win");
        return;
    }

    if (attempts >= maxAttempts) {
        message.textContent = "No attempts remaining!";
        endGame("loss");
        return;
    }

    message.textContent = `${bulls} Bulls and ${cows} Cows. Keep trying!`;

    digitInputs.forEach(input => input.value = "");
    digitInputs[0].focus();
}
