// The function is going to work properly until we do not exceed 99:59:59
const formatTime = (ms) => {
    // if (ms == null || ms < 0) return '00:00:00';

    const hours = Math.floor(ms / 3_600_000);
    const minutes = Math.floor((ms % 3_600_000) / 60_000);
    const seconds = Math.floor((ms % 60_000) / 1000);

    return [hours, minutes, seconds]
        .map(v => String(v).padStart(2, '0'))
        .join(':');
};

var workDuration = 25_000; // Default value
var breakDuration = 5_000; // Default value

const clock = document.getElementById('clock-value');
const toggleBtn = document.getElementById('toggle-btn');


toggleBtn.addEventListener('click', () => {
    startTimer(workDuration);
});

// Update the display value
const updateDisplayValue = (value) => {
    clock.textContent = formatTime(value);
}


// Start the timer
const startTimer = (duration) => {
    if (duration < 0) {
        return;
    }

    const targer = Date.now() + duration;
    const tick = setInterval(() => {
        remainig = targer - Date.now();
        if (remainig <= 0) {
            clearInterval(tick);
            return;
        }

        updateDisplayValue(remainig);
    }, 1000);
}