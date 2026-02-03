const DATA = {
  "dev-basics": [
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
  ],
  "ai-prompts": [
    "My application crashes during startup. The expected behavior is for it to load normally. Please help me understand what might be wrong.",
    "I am seeing an error when calling my API. The expected behavior is to receive valid data from the server. Please help me identify the issue.",
    "After deploying the latest changes, nothing seems to update. The expected behavior is to see the new version running in production. Please help me understand why this is happening.",
    "Sometimes users are unable to log in. The expected behavior is for the login process to work consistently. Please help me figure out what could be causing this.",
    "Clicking a button does not trigger any action. The expected behavior is for the action to run when the button is clicked. Please help me debug this.",
    "A database query takes much longer than expected. The expected behavior is for it to execute quickly. Please help me understand possible reasons.",
    "Form validation behaves inconsistently. The expected behavior is to show clear validation messages. Please help me identify what might be wrong.",
    "The build fails without a clear explanation. The expected behavior is for the build to complete successfully. Please help me understand the cause.",
    "Data does not persist after submission. The expected behavior is for the data to be saved correctly. Please help me troubleshoot this issue.",
    "An error message appears but does not provide useful details. The expected behavior is to receive a clear and helpful message. Please help me understand how to improve this.",
  ],
};

const elements = {
  textDisplay: document.getElementById("text-display"),
  hiddenInput: document.getElementById("hidden-input"),
  results: document.getElementById("results"),
  wpm: document.getElementById("wpm"),
  accuracy: document.getElementById("accuracy"),
  restartBtn: document.getElementById("restart-btn"),
  gameContainer: document.getElementById("game-container"),
  instructions: document.getElementById("instructions"),
  categorySelect: document.getElementById("category-select"),
};

let state = {
  category: "dev-basics",
  paragraph: "",
  input: "",
  startTime: null,
  endTime: null,
  isFinished: false,
  mistakes: 0,
};

function initGame() {
  // Reset state
  const currentList = DATA[state.category];
  const randomIndex = Math.floor(Math.random() * currentList.length);
  state.paragraph = currentList[randomIndex];
  state.input = "";
  state.startTime = null;
  state.endTime = null;
  state.isFinished = false;
  state.mistakes = 0;

  // Reset UI
  elements.results.classList.add("hidden");
  elements.instructions.classList.remove("hidden");
  elements.hiddenInput.value = "";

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
  }
}

function handleInput() {
  if (state.isFinished) return;

  const val = elements.hiddenInput.value;

  state.input = val;

  if (!state.startTime && state.input.length > 0) {
    // Prevent starting if backspacing empty input
    state.startTime = new Date();
    elements.instructions.classList.add("hidden");
  }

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

  // Word = 5 chars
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

  elements.wpm.textContent = wpm < 0 || !isFinite(wpm) ? 0 : wpm;
  elements.accuracy.textContent = accuracy + "%";
}

// Event Listeners
elements.hiddenInput.addEventListener("input", handleInput);

// Category Selection
elements.categorySelect.addEventListener("change", (e) => {
  state.category = e.target.value;
  localStorage.setItem("devtype-category", state.category);
  elements.hiddenInput.blur(); // Unfocus to avoid typing artifacts
  initGame();
});

// Focus trap / Maintain focus
document.addEventListener("keydown", (e) => {
  if (state.isFinished && e.key === "Enter") {
    initGame();
    return;
  }

  // If user is interacting with select dropdown, don't steal focus
  if (document.activeElement === elements.categorySelect) return;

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

// Load saved category
const savedCategory = localStorage.getItem("devtype-category");
if (savedCategory && DATA[savedCategory]) {
  state.category = savedCategory;
  elements.categorySelect.value = savedCategory;
}

// Start
initGame();
