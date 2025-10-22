// Elements
const wPlus = document.getElementById('w-plus');
const wMinus = document.getElementById('w-minus');
const wmEl = document.getElementById('w-minutes');

const bPlus = document.getElementById('b-plus');
const bMinus = document.getElementById('b-minus');
const bmEl = document.getElementById('b-minutes');

const cdM = document.getElementById('countdown-m');
const cdS = document.getElementById('countdown-s');

const timerStateEl = document.getElementById('timer-state');
const startStopBtn = document.getElementById('start-stop');
const pauseBtn = document.getElementById('pause');
const resetBtn = document.getElementById('reset');

const WORK = "Work";
const BREAK = "Break";

// Timer internals
let intervalId = null;
let running = false;
let paused = false;

// active minutes/seconds (numbers)
let activeMin = parseInt(wmEl.textContent, 10) || 25;
let activeSec = 0;
let currentPhase = WORK; // or BREAK

// Helper: ensure integers
const toInt = (v, fallback = 0) => {
    const n = parseInt(v, 10);
    return Number.isFinite(n) ? n : fallback;
};

// UI update helpers
function renderCountdown() {
    cdM.textContent = String(activeMin);
    cdS.textContent = String(activeSec).padStart(2, '0');
    timerStateEl.textContent = running ? currentPhase : 'Ready';
}

function setButtonsRunningState(isRunning) {
    // disable minute adjustments while running for simplicity
    wPlus.disabled = isRunning;
    wMinus.disabled = isRunning || toInt(wmEl.textContent) <= 0;
    bPlus.disabled = isRunning;
    bMinus.disabled = isRunning || toInt(bmEl.textContent) <= 0;
    pauseBtn.disabled = !isRunning;
    startStopBtn.textContent = isRunning ? 'Stop' : 'Start';
}

// Initialize UI from inputs
function initializeFromInputs() {
    const work = toInt(wmEl.textContent, 25);
    const br = toInt(bmEl.textContent, 5);

    // sanitize displayed values
    wmEl.textContent = String(Math.max(0, work));
    bmEl.textContent = String(Math.max(0, br));

    // set active values if not running
    if (!running) {
        currentPhase = WORK;
        activeMin = Math.max(0, toInt(wmEl.textContent, 25));
        activeSec = 0;
        renderCountdown();
        setButtonsRunningState(false);
    }
}

// The tick called each second while running
function tick() {
    // if paused, do nothing
    if (paused) return;

    // decrement seconds; when seconds go below 0, decrement minute and set seconds to 59
    if (activeSec === 0) {
        if (activeMin === 0) {
            // phase finished -> switch phase
            if (currentPhase === WORK) {
                currentPhase = BREAK;
                activeMin = toInt(bmEl.textContent, 5);
                activeSec = 0;
            } else {
                currentPhase = WORK;
                activeMin = toInt(wmEl.textContent, 25);
                activeSec = 0;
            }
        } else {
            activeMin -= 1;
            activeSec = 59;
        }
    } else {
        activeSec -= 1;
    }

    // update UI
    renderCountdown();
}

// Controls
startStopBtn.addEventListener('click', () => {
    if (!running) {
        // start
        initializeFromInputs();
        running = true;
        paused = false;
        setButtonsRunningState(true);
        timerStateEl.textContent = currentPhase;
        // ensure only one interval
        if (intervalId) clearInterval(intervalId);
        intervalId = setInterval(tick, 1000);
    } else {
        // stop
        running = false;
        paused = false;
        setButtonsRunningState(false);
        if (intervalId) { clearInterval(intervalId); intervalId = null; }
        // reset to initial ready state
        timerStateEl.textContent = 'Stopped';
    }
});

pauseBtn.addEventListener('click', () => {
    if (!running) return;
    paused = !paused;
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    timerStateEl.textContent = paused ? 'Paused' : currentPhase;
});

resetBtn.addEventListener('click', () => {
    // stop and reset active times to values from the inputs
    running = false;
    paused = false;
    if (intervalId) { clearInterval(intervalId); intervalId = null; }
    currentPhase = WORK;
    activeMin = toInt(wmEl.textContent, 25);
    activeSec = 0;
    pauseBtn.textContent = 'Pause';
    setButtonsRunningState(false);
    renderCountdown();
});

// minute adjust handlers (change displayed minutes; if not running, also update countdown)
wPlus.addEventListener('click', () => {
    const newV = toInt(wmEl.textContent, 0) + 1;
    wmEl.textContent = String(newV);
    if (!running && currentPhase === WORK) {
        activeMin = newV;
        activeSec = 0;
        renderCountdown();
    }
    setButtonsRunningState(running);
});

wMinus.addEventListener('click', () => {
    const newV = Math.max(0, toInt(wmEl.textContent, 0) - 1);
    wmEl.textContent = String(newV);
    if (!running && currentPhase === WORK) {
        activeMin = newV;
        activeSec = 0;
        renderCountdown();
    }
    setButtonsRunningState(running);
});

bPlus.addEventListener('click', () => {
    const newV = toInt(bmEl.textContent, 0) + 1;
    bmEl.textContent = String(newV);
    if (!running && currentPhase === BREAK) {
        activeMin = newV;
        activeSec = 0;
        renderCountdown();
    }
    setButtonsRunningState(running);
});

bMinus.addEventListener('click', () => {
    const newV = Math.max(0, toInt(bmEl.textContent, 0) - 1);
    bmEl.textContent = String(newV);
    if (!running && currentPhase === BREAK) {
        activeMin = newV;
        activeSec = 0;
        renderCountdown();
    }
    setButtonsRunningState(running);
});

// initialize on page load
initializeFromInputs();