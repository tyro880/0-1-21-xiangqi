const Menu = (function() {
    let settings = {
        sound: true,
        boardStyle: 'wood',
        animationSpeed: 1,
        totalTime: 10,
        moveTime: 60
    };

    let selectedSide = 'red';

    function formatTimeDisplay(seconds) {
        if (seconds >= 60) {
            const mins = seconds / 60;
            return mins + (mins === 1 ? '分钟' : '分钟');
        }
        return seconds + '秒';
    }

    function loadSettings() {
        const saved = localStorage.getItem('xiangqi_settings');
        if (saved) {
            try {
                settings = { ...settings, ...JSON.parse(saved) };
            } catch (e) {
                console.error('Failed to load settings:', e);
            }
        }
        applySettings();
    }

    function saveSettings() {
        localStorage.setItem('xiangqi_settings', JSON.stringify(settings));
    }

    function applySettings() {
        const toggle = document.getElementById('toggle-sound');
        if (toggle) {
            if (settings.sound) {
                toggle.classList.add('active');
            } else {
                toggle.classList.remove('active');
            }
        }

        const styleOptions = document.querySelectorAll('.style-option');
        styleOptions.forEach(option => {
            const style = option.dataset.style;
            if (style === settings.boardStyle) {
                option.classList.add('active');
            } else {
                option.classList.remove('active');
            }
        });

        const speedSlider = document.getElementById('animation-speed');
        if (speedSlider) {
            speedSlider.value = settings.animationSpeed;
        }

        const totalTimeSlider = document.getElementById('total-time');
        const totalTimeValue = document.getElementById('total-time-value');
        if (totalTimeSlider && totalTimeValue) {
            totalTimeSlider.value = settings.totalTime;
            totalTimeValue.textContent = settings.totalTime + '分钟';
        }

        const moveTimeSlider = document.getElementById('move-time');
        const moveTimeValue = document.getElementById('move-time-value');
        if (moveTimeSlider && moveTimeValue) {
            moveTimeSlider.value = settings.moveTime;
            moveTimeValue.textContent = formatTimeDisplay(settings.moveTime);
        }

        const sideOptions = document.querySelectorAll('.side-option');
        sideOptions.forEach(option => {
            const side = option.dataset.side;
            if (side === selectedSide) {
                option.classList.add('active');
            } else {
                option.classList.remove('active');
            }
        });
    }

    function showPage(pageId) {
        const pages = document.querySelectorAll('.page');
        pages.forEach(page => {
            page.classList.remove('active');
        });
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
        }
    }

    function initMenuButtons() {
        document.getElementById('btn-ai').addEventListener('click', () => {
            showPage('difficulty-page');
        });

        document.getElementById('btn-pvp').addEventListener('click', () => {
            Game.startGame('pvp', null);
            showPage('game-page');
        });

        document.getElementById('btn-watch').addEventListener('click', () => {
            Game.startGame('watch', 'normal');
            showPage('game-page');
        });
    }

    function initDifficultyButtons() {
        const difficultyBtns = document.querySelectorAll('.difficulty-btn');
        difficultyBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const level = btn.dataset.level;
                Game.startGame('ai', level, selectedSide);
                showPage('game-page');
            });
        });

        const sideOptions = document.querySelectorAll('.side-option');
        sideOptions.forEach(option => {
            option.addEventListener('click', () => {
                sideOptions.forEach(o => o.classList.remove('active'));
                option.classList.add('active');
                selectedSide = option.dataset.side;
            });
        });

        document.getElementById('btn-back-difficulty').addEventListener('click', () => {
            showPage('menu-page');
        });
    }

    function initSettingsButtons() {
        document.getElementById('btn-settings').addEventListener('click', () => {
            showPage('settings-page');
        });

        document.getElementById('btn-back-settings').addEventListener('click', () => {
            showPage('menu-page');
        });

        const toggleSound = document.getElementById('toggle-sound');
        toggleSound.addEventListener('click', () => {
            settings.sound = !settings.sound;
            if (settings.sound) {
                toggleSound.classList.add('active');
            } else {
                toggleSound.classList.remove('active');
            }
            saveSettings();
        });

        const styleOptions = document.querySelectorAll('.style-option');
        styleOptions.forEach(option => {
            option.addEventListener('click', () => {
                styleOptions.forEach(o => o.classList.remove('active'));
                option.classList.add('active');
                settings.boardStyle = option.dataset.style;
                saveSettings();
            });
        });

        const speedSlider = document.getElementById('animation-speed');
        speedSlider.addEventListener('input', () => {
            settings.animationSpeed = parseInt(speedSlider.value);
            saveSettings();
        });

        const totalTimeSlider = document.getElementById('total-time');
        const totalTimeValue = document.getElementById('total-time-value');
        totalTimeSlider.addEventListener('input', () => {
            settings.totalTime = parseInt(totalTimeSlider.value);
            totalTimeValue.textContent = settings.totalTime + '分钟';
            saveSettings();
        });

        const moveTimeSlider = document.getElementById('move-time');
        const moveTimeValue = document.getElementById('move-time-value');
        moveTimeSlider.addEventListener('input', () => {
            settings.moveTime = parseInt(moveTimeSlider.value);
            moveTimeValue.textContent = formatTimeDisplay(settings.moveTime);
            saveSettings();
        });
    }

    function initRulesButtons() {
        document.getElementById('btn-rules').addEventListener('click', () => {
            showPage('rules-page');
        });

        document.getElementById('btn-back-rules').addEventListener('click', () => {
            showPage('menu-page');
        });
    }

    function getSettings() {
        return { ...settings };
    }

    function playSound(type) {
        if (!settings.sound) return;
        
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        switch (type) {
            case 'move':
                oscillator.frequency.value = 440;
                oscillator.type = 'sine';
                gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.1);
                break;
            case 'capture':
                oscillator.frequency.value = 220;
                oscillator.type = 'square';
                gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.2);
                break;
            case 'check':
                oscillator.frequency.value = 660;
                oscillator.type = 'sawtooth';
                gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.3);
                break;
            case 'gameover':
                oscillator.frequency.value = 330;
                oscillator.type = 'triangle';
                gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.5);
                break;
        }
    }

    function init() {
        loadSettings();
        initMenuButtons();
        initDifficultyButtons();
        initSettingsButtons();
        initRulesButtons();
    }

    document.addEventListener('DOMContentLoaded', init);

    return {
        showPage,
        getSettings,
        playSound
    };
})();
