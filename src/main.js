import "./style.css";

const PARAGRAPHS = [
  "A developer writes instructions that tell the computer what to do.",
  "Debugging is like being the detective in a crime movie where you are also the murderer.",
  "The code works on my machine, so the problem must be somewhere else.",
  "Keep your functions small and focused on doing one thing well.",
  "Comments should explain why the code exists, not what it does.",
  "Learning to type faster allows you to keep up with your own thoughts.",
  "Consistency in naming variables makes the code easier to read for everyone.",
  "Git helps us track changes and collaborate without losing our work.",
  "Premature optimization is the root of all evil in programming.",
  "A good error message tells you what went wrong and how to fix it.",
  "Writing tests gives you the confidence to refactor your code later.",
  "The best code is the code you never had to write.",
  "Ideally, your code should be self-documenting and easy to understand.",
  "Continuous integration ensures that the build is always stable.",
  "Simplicity is the soul of efficiency.",
];

const elements = {
  textDisplay: document.getElementById("text-display"),
  hiddenInput: document.getElementById("hidden-input"),
  caret: document.getElementById("caret"),
  results: document.getElementById("results"),
  wpm: document.getElementById("wpm"),
  accuracy: document.getElementById("accuracy"),
  restartBtn: document.getElementById("restart-btn"),
  gameContainer: document.getElementById("game-container"),
  instructions: document.getElementById("instructions"),
};

let state = {
  paragraph: "",
  input: "",
  startTime: null,
  endTime: null,
  isFinished: false,
  mistakes: 0,
};

function initGame() {
  // Reset state
  const randomIndex = Math.floor(Math.random() * PARAGRAPHS.length);
  state.paragraph = PARAGRAPHS[randomIndex];
  state.input = "";
  state.startTime = null;
  state.endTime = null;
  state.isFinished = false;
  state.mistakes = 0;

  // Reset UI
  elements.results.classList.add("hidden");
  elements.instructions.classList.remove("hidden");
  elements.hiddenInput.value = "";
  // elements.caret.style.display = 'block'; // Removing manual caret

  // Render text
  renderText();

  // Focus input
  elements.hiddenInput.focus();
}

function renderText() {
  elements.textDisplay.innerHTML = "";
  state.paragraph.split("").forEach((char) => {
    const span = document.createElement("span");
    span.textContent = char;
    span.classList.add("char");
    elements.textDisplay.appendChild(span);
  });
  // Initial caret position logic handled by updateVisuals
  updateVisuals();
}

function updateVisuals() {
  const chars = elements.textDisplay.querySelectorAll(".char");
  const inputLen = state.input.length;

  // Update char classes
  chars.forEach((charSpan, index) => {
    if (index < inputLen) {
      const typedChar = state.input[index];
      const originalChar = state.paragraph[index];

      charSpan.classList.remove("correct", "incorrect", "current");

      if (typedChar === originalChar) {
        charSpan.classList.add("correct");
      } else {
        charSpan.classList.add("incorrect");
      }
    } else {
      charSpan.classList.remove("correct", "incorrect", "current");
    }
  });

  // Update Caret Position
  if (inputLen < chars.length) {
    const currentChar = chars[inputLen];
    currentChar.classList.add("current");

    // Move floating caret if we want to use that instead of pseudo-element
    // const rect = currentChar.getBoundingClientRect();
    // const containerRect = elements.textDisplay.getBoundingClientRect();
    // elements.caret.style.left = (rect.left - containerRect.left) + 'px';
    // elements.caret.style.top = (rect.top - containerRect.top) + 'px';
  }
}

function handleInput() {
  if (state.isFinished) return;

  const val = elements.hiddenInput.value;

  // Handle backspace or deletions (simpler to just sync with input value)
  state.input = val;

  if (!state.startTime && state.input.length > 0) {
    state.startTime = new Date();
    elements.instructions.classList.add("hidden");
  }

  // Check for mistakes on the fly (optional, sticking to final calculation or per-char)
  // We already do visual updates in updateVisuals set by input event
  updateVisuals();

  // Check completion
  if (state.input.length >= state.paragraph.length) {
    finishGame();
  }
}

function finishGame() {
  state.endTime = new Date();
  state.isFinished = true;
  elements.hiddenInput.blur();

  calculateResults();
  elements.results.classList.remove("hidden");

  // Quick focus fix for button
  elements.restartBtn.focus();
}

function calculateResults() {
  const timeTakenSecs = (state.endTime - state.startTime) / 1000;
  const timeTakenMins = timeTakenSecs / 60;

  // WPM = (Total Characters / 5) / Time (mins)
  // Standard WPM calculation uses all characters properly typed?
  // Usually it's (All Typed Chars / 5) / Time -- Gross WPM
  // Net WPM takes errors into account.
  // Let's stick to simple Gross WPM first or adjusted.
  // User requested "WPM".

  const words = state.paragraph.length / 5;
  const wpm = Math.round(words / timeTakenMins);

  // Accuracy
  let correctCount = 0;
  for (let i = 0; i < state.paragraph.length; i++) {
    if (state.input[i] === state.paragraph[i]) {
      correctCount++;
    }
  }
  const accuracy = Math.round((correctCount / state.paragraph.length) * 100);

  elements.wpm.textContent = wpm;
  elements.accuracy.textContent = accuracy + "%";
}

// Event Listeners
elements.hiddenInput.addEventListener("input", handleInput);

// Focus trap / Maintain focus
document.addEventListener("keydown", (e) => {
  if (state.isFinished && e.key === "Enter") {
    initGame();
    return;
  }

  // If not finished, keep focus on input unless clicking elsewhere intentionally?
  // Actually, just focus it if the user starts typing and it's not focused?
  // Better to just keep it focused if it's the game container.
  if (!state.isFinished && document.activeElement !== elements.hiddenInput) {
    elements.hiddenInput.focus();
  }
});

document.addEventListener("click", (e) => {
  if (elements.gameContainer.contains(e.target)) {
    elements.hiddenInput.focus();
  }
});

elements.restartBtn.addEventListener("click", initGame);

// Start
initGame();
