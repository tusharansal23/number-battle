// Generate a random number with unique digits
function generateSecretNumber(length) {
    const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

    for (let i = digits.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [digits[i], digits[j]] = [digits[j], digits[i]];
    }

    // First digit cannot be zero
    if (digits[0] === "0") {
        const nonZeroIndex = digits.findIndex(digit => digit !== "0");
        [digits[0], digits[nonZeroIndex]] =
            [digits[nonZeroIndex], digits[0]];
    }

    return digits.slice(0, length).join("");
}

// Create digit inputs dynamically
function createDigitInputs(length) {
    digitContainer.innerHTML = "";

    for (let i = 0; i < length; i++) {
        const input = document.createElement("input");

        input.type = "text";
        input.maxLength = 1;
        input.inputMode = "numeric";
        input.className = "digit";
        input.autocomplete = "off";
        input.setAttribute("aria-label", `Digit ${i + 1}`);

        digitContainer.appendChild(input);
    }

    digitInputs = Array.from(
        digitContainer.querySelectorAll(".digit")
    );

    digitInputs.forEach((input, index) => {
        input.addEventListener("input", () => {
            input.value = input.value.replace(/\D/g, "").slice(-1);

            if (input.value && index < digitInputs.length - 1) {
                digitInputs[index + 1].focus();
            }
        });

        input.addEventListener("keydown", event => {
            if (
                event.key === "Backspace" &&
                !input.value &&
                index > 0
            ) {
                digitInputs[index - 1].focus();
            }

            if (event.key === "Enter") {
                submitGuess();
            }
        });
    });
}

// Calculate Bulls and Cows
function calculateResult(guess, secret) {
    let bulls = 0;
    let cows = 0;

    for (let i = 0; i < guess.length; i++) {
        if (guess[i] === secret[i]) {
            bulls++;
        } else if (secret.includes(guess[i])) {
            cows++;
        }
    }

    return { bulls, cows };
}
