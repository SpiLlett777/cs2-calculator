import type {
  BinaryOperation,
  Operation,
  State,
  UnaryOperation,
} from "./types/models";

let state: State = {
  currentInput: "0",
  previousInput: "",
  operation: null,
  result: 0,
  mode: "normal",
  timer: 40,
};

const add: BinaryOperation = (a, b) => a + b;
const subtract: BinaryOperation = (a, b) => a - b;
const multiply: BinaryOperation = (a, b) => a * b;
const divide: BinaryOperation = (a, b) => {
  if (b === 0) throw new Error("DIVISION BY ZERO");
  return a / b;
};
const power: BinaryOperation = (a, b) => Math.pow(a, b);
const sqrt: UnaryOperation = (a) => Math.sqrt(a);

const withLogging =
  <T extends (...args: any[]) => any>(fn: T) =>
  (...args: Parameters<T>): ReturnType<T> => {
    console.log(`[LOG] ${fn.name}`);
    console.log(`[ARGS] ${args}`);

    const result = fn(...args);

    console.log(`[RESULT] ${result}`);

    return result;
  };

const loggedOperations = {
  add: withLogging(add),
  subtract: withLogging(subtract),
  multiply: withLogging(multiply),
  divide: withLogging(divide),
  power: withLogging(power),
  sqrt: withLogging(sqrt),
};

const display = document.querySelector(".app__display")!;
const app = document.querySelector(".app")!;
const timerEl = document.querySelector(".bomb__timer")!;
const bombPanel = document.querySelector(".bomb")!;
const warning = document.querySelector(".app__warning")!;
const statusText = document.querySelector(".status__text")!;

const bombAudio = document.getElementById("bombAudio") as HTMLAudioElement;
const explosionAudio = document.getElementById(
  "explosionAudio",
) as HTMLAudioElement;
const successAudio = document.getElementById(
  "successAudio",
) as HTMLAudioElement;
const clickAudio = document.getElementById("clickAudio") as HTMLAudioElement;

let bombTimer: number | undefined;

const updateState = (updater: (prev: State) => State) => {
  state = updater(state);
  render();
};

const render = () => {
  display.textContent = state.currentInput;

  if (state.mode === "normal") {
    statusText.textContent = "SAFE";
    warning.textContent = "SYSTEM NOMINAL";
  }

  if (state.mode === "armed") {
    statusText.textContent = "ARMED";
    warning.textContent = "ENTER DEFUSE CODE";
  }

  if (state.mode === "defused") {
    statusText.textContent = "DEFUSED";
    warning.textContent = "DEVICE DEFUSED";
  }

  if (state.mode === "exploded") {
    statusText.textContent = "DESTROYED";
    warning.textContent = "DEVICE DESTROYED";
  }
};

const appendDot = () => {
  if (state.mode === "armed" || state.mode === "exploded") return;

  if (state.currentInput.includes(".")) return;

  clickAudio.currentTime = 0;
  clickAudio.play();

  updateState((prev) => {
    if (
      prev.currentInput === "" ||
      prev.currentInput === "0" ||
      prev.currentInput === "ERROR"
    ) {
      return { ...prev, currentInput: "0." };
    }
    return { ...prev, currentInput: prev.currentInput + "." };
  });
};

const appendNumber = (value: string) => {
  if (state.mode === "armed" || state.mode === "exploded") return;

  if (triggerBombChance()) return;

  if (value === ".") {
    appendDot();
    return;
  }

  clickAudio.currentTime = 0;
  clickAudio.play();

  updateState((prev) => {
    const isNewInput =
      prev.currentInput === "0" || prev.currentInput === "ERROR";
    return {
      ...prev,
      currentInput: isNewInput ? value : prev.currentInput + value,
    };
  });
};

const setOperation = (operation: Operation) => {
  if (state.mode === "armed" || state.mode === "exploded") return;

  clickAudio.currentTime = 0;
  clickAudio.play();

  updateState((prev) => ({
    ...prev,
    previousInput: prev.currentInput,
    currentInput: "0",
    operation,
  }));
};

const calculate = () => {
  if (state.mode === "armed" || state.mode === "exploded") return;

  if (!state.operation || !state.previousInput) return;

  clickAudio.currentTime = 0;
  clickAudio.play();

  try {
    const a = Number(state.previousInput);
    const b = Number(state.currentInput);

    const operation = loggedOperations[state.operation];
    const result = operation(a, b);

    updateState((prev) => ({
      ...prev,
      result,
      currentInput: String(result),
      previousInput: "",
      operation: null,
    }));
  } catch {
    updateState((prev) => ({
      ...prev,
      currentInput: "ERROR",
    }));
  }
};

const clearAll = () => {
  if (state.mode === "armed" || state.mode === "exploded") return;

  clickAudio.currentTime = 0;
  clickAudio.play();

  updateState((prev) => ({
    ...prev,
    currentInput: "0",
    previousInput: "",
    operation: null,
  }));
};

const deleteLast = () => {
  if (state.mode === "armed" || state.mode === "exploded") return;

  clickAudio.currentTime = 0;
  clickAudio.play();

  updateState((prev) => ({
    ...prev,
    currentInput:
      prev.currentInput.length <= 1 ? "0" : prev.currentInput.slice(0, -1),
  }));
};

const calculateSqrt = () => {
  if (state.mode === "armed" || state.mode === "exploded") return;

  clickAudio.currentTime = 0;
  clickAudio.play();

  try {
    const value = Number(state.currentInput);

    if (value < 0) throw new Error();

    const result = Math.sqrt(value);

    updateState((prev) => ({
      ...prev,
      result,
      currentInput: String(result),
    }));
  } catch {
    updateState((prev) => ({
      ...prev,
      currentInput: "ERROR",
    }));
  }
};

const triggerBombChance = (): boolean => {
  const chance = Math.random();
  if (chance < 0.08 && state.mode === "normal") {
    armBomb();
    return true;
  }
  return false;
};

const armBomb = () => {
  updateState((prev) => ({
    ...prev,
    mode: "armed",
    timer: 40,
    currentInput: "ARMED",
  }));

  app.classList.add("armed");

  bombPanel.classList.remove("bomb--hidden");

  bombPanel.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });

  bombAudio.currentTime = 0;
  bombAudio.play();

  let time = 40;

  timerEl.textContent = "00:40";

  bombTimer = window.setInterval(() => {
    time--;
    timerEl.textContent = "00:" + (time < 10 ? "0" : "") + time;
    if (time <= 0) explode();
  }, 1000);
};

const explode = async () => {
  if (state.mode === "exploded") return;

  if (bombTimer) clearInterval(bombTimer);

  bombAudio.pause();
  bombAudio.currentTime = 0;

  explosionAudio.currentTime = 0;
  explosionAudio.play();

  updateState((prev) => ({
    ...prev,
    mode: "exploded",
    currentInput: "BOOM",
  }));

  app.classList.add("exploded");

  document.body.style.pointerEvents = "none";

  setTimeout(async () => {
    await fetch("/explode", {
      method: "POST",
    });
  }, 4500);
};

const defuse = () => {
  if (state.mode === "exploded") return;

  const input = (document.querySelector(".defuse__input") as HTMLInputElement)
    .value;

  if (input === "7355608") {
    const defuseInput = document.querySelector(
      ".defuse__input",
    ) as HTMLInputElement;

    defuseInput.value = "";

    if (bombTimer) clearInterval(bombTimer);

    bombAudio.pause();
    bombAudio.currentTime = 0;

    successAudio.currentTime = 0;
    successAudio.play();

    bombPanel.classList.add("bomb--hidden");

    app.classList.remove("armed");

    updateState((prev) => ({
      ...prev,
      mode: "defused",
      currentInput: "DEFUSED",
    }));

    setTimeout(() => {
      updateState((prev) => ({
        ...prev,
        mode: "normal",
        currentInput: "0",
      }));
    }, 3000);
  } else {
    explode();
  }
};

document.querySelectorAll(".number").forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.getAttribute("data-value")!;
    appendNumber(value);
  });
});

document.querySelectorAll(".operation").forEach((button) => {
  button.addEventListener("click", () => {
    const operation = button.getAttribute("data-op") as Operation;
    setOperation(operation);
  });
});

document.getElementById("equals")!.addEventListener("click", calculate);
document.getElementById("clear")!.addEventListener("click", clearAll);
document.getElementById("delete")!.addEventListener("click", deleteLast);
document.getElementById("sqrt")!.addEventListener("click", calculateSqrt);
document.getElementById("power")!.addEventListener("click", () => {
  setOperation("power");
});
document.querySelector(".defuse__button")!.addEventListener("click", defuse);
document.querySelector(".defuse__input")!.addEventListener("keypress", (e) => {
  const event = e as KeyboardEvent;
  if (event.key === "Enter") defuse();
});

const spawnParticle = () => {
  const particle = document.createElement("span");
  particle.className = "particle";
  particle.style.left = Math.random() * 100 + "%";
  particle.style.animationDuration = 8 + Math.random() * 10 + "s";
  particle.style.opacity = String(Math.random());
  document.querySelector(".particles")?.appendChild(particle);
  setTimeout(() => particle.remove(), 18000);
};

setInterval(spawnParticle, 120);

render();
