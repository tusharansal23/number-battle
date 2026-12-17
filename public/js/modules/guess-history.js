function addHistory(guess, bulls, cows) {
    if (historyList.querySelector(".empty-history")) {
        historyList.innerHTML = "";
    }

    const row = document.createElement("div");
    row.className = "history-row";

    const guessText = document.createElement("span");
    guessText.className = "history-guess";
    guessText.textContent = guess;

    const resultText = document.createElement("span");
    resultText.className = "history-result";
    resultText.textContent = `${bulls} Bulls · ${cows} Cows`;

    row.append(guessText, resultText);
    historyList.prepend(row);
}
