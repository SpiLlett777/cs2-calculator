var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
let state = {
    currentInput: "0",
    previousInput: "",
    operation: null,
    result: 0,
    mode: "normal",
    timer: 40,
};
const add = (a, b) => a + b;
const subtract = (a, b) => a - b;
const multiply = (a, b) => a * b;
const divide = (a, b) => {
    if (b === 0)
        throw new Error("DIVISION BY ZERO");
    return a / b;
};
const power = (a, b) => Math.pow(a, b);
const sqrt = (a) => Math.sqrt(a);
const withLogging = (fn) => (...args) => {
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
const display = document.querySelector(".app__display");
const app = document.querySelector(".app");
const timerEl = document.querySelector(".bomb__timer");
const bombPanel = document.querySelector(".bomb");
const warning = document.querySelector(".app__warning");
const statusText = document.querySelector(".status__text");
const bombAudio = document.getElementById("bombAudio");
const explosionAudio = document.getElementById("explosionAudio");
const successAudio = document.getElementById("successAudio");
const clickAudio = document.getElementById("clickAudio");
let bombTimer;
const updateState = (updater) => {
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
    if (state.mode === "armed" || state.mode === "exploded")
        return;
    if (state.currentInput.includes("."))
        return;
    clickAudio.currentTime = 0;
    clickAudio.play();
    updateState((prev) => {
        if (prev.currentInput === "" ||
            prev.currentInput === "0" ||
            prev.currentInput === "ERROR") {
            return Object.assign(Object.assign({}, prev), { currentInput: "0." });
        }
        return Object.assign(Object.assign({}, prev), { currentInput: prev.currentInput + "." });
    });
};
const appendNumber = (value) => {
    if (state.mode === "armed" || state.mode === "exploded")
        return;
    if (triggerBombChance())
        return;
    if (value === ".") {
        appendDot();
        return;
    }
    clickAudio.currentTime = 0;
    clickAudio.play();
    updateState((prev) => {
        const isNewInput = prev.currentInput === "0" || prev.currentInput === "ERROR";
        return Object.assign(Object.assign({}, prev), { currentInput: isNewInput ? value : prev.currentInput + value });
    });
};
const setOperation = (operation) => {
    if (state.mode === "armed" || state.mode === "exploded")
        return;
    clickAudio.currentTime = 0;
    clickAudio.play();
    updateState((prev) => (Object.assign(Object.assign({}, prev), { previousInput: prev.currentInput, currentInput: "0", operation })));
};
const calculate = () => {
    if (state.mode === "armed" || state.mode === "exploded")
        return;
    if (!state.operation || !state.previousInput)
        return;
    clickAudio.currentTime = 0;
    clickAudio.play();
    try {
        const a = Number(state.previousInput);
        const b = Number(state.currentInput);
        const operation = loggedOperations[state.operation];
        const result = operation(a, b);
        updateState((prev) => (Object.assign(Object.assign({}, prev), { result, currentInput: String(result), previousInput: "", operation: null })));
    }
    catch (_a) {
        updateState((prev) => (Object.assign(Object.assign({}, prev), { currentInput: "ERROR" })));
    }
};
const clearAll = () => {
    if (state.mode === "armed" || state.mode === "exploded")
        return;
    clickAudio.currentTime = 0;
    clickAudio.play();
    updateState((prev) => (Object.assign(Object.assign({}, prev), { currentInput: "0", previousInput: "", operation: null })));
};
const deleteLast = () => {
    if (state.mode === "armed" || state.mode === "exploded")
        return;
    clickAudio.currentTime = 0;
    clickAudio.play();
    updateState((prev) => (Object.assign(Object.assign({}, prev), { currentInput: prev.currentInput.length <= 1 ? "0" : prev.currentInput.slice(0, -1) })));
};
const calculateSqrt = () => {
    if (state.mode === "armed" || state.mode === "exploded")
        return;
    clickAudio.currentTime = 0;
    clickAudio.play();
    try {
        const value = Number(state.currentInput);
        if (value < 0)
            throw new Error();
        const result = Math.sqrt(value);
        updateState((prev) => (Object.assign(Object.assign({}, prev), { result, currentInput: String(result) })));
    }
    catch (_a) {
        updateState((prev) => (Object.assign(Object.assign({}, prev), { currentInput: "ERROR" })));
    }
};
const triggerBombChance = () => {
    const chance = Math.random();
    if (chance < 0.08 && state.mode === "normal") {
        armBomb();
        return true;
    }
    return false;
};
const armBomb = () => {
    updateState((prev) => (Object.assign(Object.assign({}, prev), { mode: "armed", timer: 40, currentInput: "ARMED" })));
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
        if (time <= 0)
            explode();
    }, 1000);
};
const explode = () => __awaiter(void 0, void 0, void 0, function* () {
    if (state.mode === "exploded")
        return;
    if (bombTimer)
        clearInterval(bombTimer);
    bombAudio.pause();
    bombAudio.currentTime = 0;
    explosionAudio.currentTime = 0;
    explosionAudio.play();
    updateState((prev) => (Object.assign(Object.assign({}, prev), { mode: "exploded", currentInput: "BOOM" })));
    app.classList.add("exploded");
    document.body.style.pointerEvents = "none";
    setTimeout(() => __awaiter(void 0, void 0, void 0, function* () {
        yield fetch("/explode", {
            method: "POST",
        });
    }), 4500);
});
const defuse = () => {
    if (state.mode === "exploded")
        return;
    const input = document.querySelector(".defuse__input")
        .value;
    if (input === "7355608") {
        const defuseInput = document.querySelector(".defuse__input");
        defuseInput.value = "";
        if (bombTimer)
            clearInterval(bombTimer);
        bombAudio.pause();
        bombAudio.currentTime = 0;
        successAudio.currentTime = 0;
        successAudio.play();
        bombPanel.classList.add("bomb--hidden");
        app.classList.remove("armed");
        updateState((prev) => (Object.assign(Object.assign({}, prev), { mode: "defused", currentInput: "DEFUSED" })));
        setTimeout(() => {
            updateState((prev) => (Object.assign(Object.assign({}, prev), { mode: "normal", currentInput: "0" })));
        }, 3000);
    }
    else {
        explode();
    }
};
document.querySelectorAll(".number").forEach((button) => {
    button.addEventListener("click", () => {
        const value = button.getAttribute("data-value");
        appendNumber(value);
    });
});
document.querySelectorAll(".operation").forEach((button) => {
    button.addEventListener("click", () => {
        const operation = button.getAttribute("data-op");
        setOperation(operation);
    });
});
document.getElementById("equals").addEventListener("click", calculate);
document.getElementById("clear").addEventListener("click", clearAll);
document.getElementById("delete").addEventListener("click", deleteLast);
document.getElementById("sqrt").addEventListener("click", calculateSqrt);
document.getElementById("power").addEventListener("click", () => {
    setOperation("power");
});
document.querySelector(".defuse__button").addEventListener("click", defuse);
document.querySelector(".defuse__input").addEventListener("keypress", (e) => {
    const event = e;
    if (event.key === "Enter")
        defuse();
});
const spawnParticle = () => {
    var _a;
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.style.left = Math.random() * 100 + "%";
    particle.style.animationDuration = 8 + Math.random() * 10 + "s";
    particle.style.opacity = String(Math.random());
    (_a = document.querySelector(".particles")) === null || _a === void 0 ? void 0 : _a.appendChild(particle);
    setTimeout(() => particle.remove(), 18000);
};
setInterval(spawnParticle, 120);
render();
export {};
//# sourceMappingURL=main.js.map