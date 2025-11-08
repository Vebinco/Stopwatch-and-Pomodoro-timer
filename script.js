document.addEventListener('DOMContentLoaded', () => {
    const modeButtons = document.querySelectorAll('.mode-btn');
    const pomodoroDisplay = document.getElementById('pomodoro-display');
    const stopwatchDisplay = document.getElementById('stopwatch-display');
    const startBtn = document.getElementById('start');
    const pauseBtn = document.getElementById('pause');
    const resetBtn = document.getElementById('reset');
    const pomodoroView = document.getElementById('pomodoro-view');
    const stopwatchView = document.getElementById('stopwatch-view');
    const alertContainer = document.querySelector('.alert-container');
    const progressRingBar = document.querySelector('.progress-ring__bar');

    const radius = progressRingBar.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    progressRingBar.style.strokeDasharray = `${circumference} ${circumference}`;
    progressRingBar.style.strokeDashoffset = circumference;

    let currentMode = 'pomodoro';
    let timerInterval = null;
    let isRunning = false;
    
    const POMODORO_DEFAULT_TIME = 25 * 60;
    let pomodoroTime = POMODORO_DEFAULT_TIME;

    let stopwatchTime = 0;
    let lastStopwatchUpdate = 0;

    function updateDisplay() {
        if (currentMode === 'pomodoro') {
            const minutes = Math.floor(pomodoroTime / 60);
            const seconds = pomodoroTime % 60;
            pomodoroDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
            const progress = (POMODORO_DEFAULT_TIME - pomodoroTime) / POMODORO_DEFAULT_TIME;
            const offset = circumference - progress * circumference;
            progressRingBar.style.strokeDashoffset = offset;
        } else {
            const hours = Math.floor(stopwatchTime / 3600000);
            const minutes = Math.floor((stopwatchTime % 3600000) / 60000);
            const seconds = Math.floor((stopwatchTime % 60000) / 1000);
            const milliseconds = Math.floor((stopwatchTime % 1000) / 10);
            stopwatchDisplay.textContent = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(milliseconds).padStart(2, '0')}`;
        }
    }

    function switchMode(newMode) {
        if (newMode === currentMode) return;
        
        currentMode = newMode;
        resetTimer();

        modeButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.mode === newMode));
        
        const currentView = newMode === 'pomodoro' ? stopwatchView : pomodoroView;
        const nextView = newMode === 'pomodoro' ? pomodoroView : stopwatchView;

        currentView.classList.add('fade-out');
        
        setTimeout(() => {
            currentView.style.display = 'none';
            currentView.classList.remove('fade-out');
            
            nextView.style.display = 'block';
            nextView.classList.add('fade-in');

            setTimeout(() => {
                nextView.classList.remove('fade-in');
            }, 400);

        }, 400);
    }

    function startTimer() {
        if (isRunning) return;
        isRunning = true;
        
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-flex';
        pomodoroDisplay.style.animationPlayState = 'running';
        stopwatchDisplay.style.animationPlayState = 'running';

        if (currentMode === 'pomodoro') {
            timerInterval = setInterval(() => {
                pomodoroTime--;
                updateDisplay();

                if (pomodoroTime <= 0) {
                    clearInterval(timerInterval);
                    isRunning = false;
                    showAlert();
                    resetTimer();
                }
            }, 1000);
        } else {
            lastStopwatchUpdate = Date.now();
            timerInterval = setInterval(() => {
                const now = Date.now();
                stopwatchTime += (now - lastStopwatchUpdate);
                lastStopwatchUpdate = now;
                updateDisplay();
            }, 50); // Update every 50ms for millisecond accuracy
        }
    }

    function pauseTimer() {
        if (!isRunning) return;
        isRunning = false;

        pauseBtn.style.display = 'none';
        startBtn.style.display = 'inline-flex';
        pomodoroDisplay.style.animationPlayState = 'paused';
        stopwatchDisplay.style.animationPlayState = 'paused';
        
        clearInterval(timerInterval);
    }

    function resetTimer() {
        pauseTimer();
        
        if (currentMode === 'pomodoro') {
            pomodoroTime = POMODORO_DEFAULT_TIME;
        } else {
            stopwatchTime = 0;
        }
        
        updateDisplay();
    }
    
    function showAlert() {
        alertContainer.classList.add('show');
        setTimeout(() => {
            alertContainer.classList.remove('show');
        }, 3000);
    }

    modeButtons.forEach(btn => btn.addEventListener('click', () => switchMode(btn.dataset.mode)));
    startBtn.addEventListener('click', startTimer);
    pauseBtn.addEventListener('click', pauseTimer);
    resetBtn.addEventListener('click', resetTimer);

    updateDisplay();
});
