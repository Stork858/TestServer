
let currentIndex = 0;
let currentClientHour = 12;
let currentWeatherIndex = 1;
const weatherTypes = [
    "EXTRASUNNY", "CLEAR", "NEUTRAL", "SMOG", "FOGGY",
    "OVERCAST", "CLOUDS", "CLEARING", "RAIN", "THUNDER",
    "SNOW", "BLIZZARD", "SNOWLIGHT", "XMAS", "HALLOWEEN"
];

function highlightItem(items, index) {
    items.forEach(btn => btn.classList.remove('active-keyboard'));
    const el = items[index];
    el.classList.add('active-keyboard');
    el.scrollIntoView({ block: 'nearest' });
}

function toggleSubmenu(submenuId, buttonEl) {
    const submenu = document.getElementById(submenuId);
    const isVisible = submenu.style.display === 'flex';

    // Wenn der Button über ID übergeben wurde, holen wir das DOM-Element
    const button = typeof buttonEl === 'string' ? document.getElementById(buttonEl) : buttonEl;

    // Wenn das Untermenü NICHT in einem anderen Submenü liegt, schließen wir ALLE anderen
    if (!button.closest('.submenu')) {
        document.querySelectorAll('.submenu').forEach(s => s.style.display = 'none');
        document.querySelectorAll('.button').forEach(b => b.classList.remove('active'));
    }

    // Toggle nur für dieses Untermenü
    if (!isVisible) {
        submenu.style.display = 'flex';
        button.classList.add('active');
    } else {
        submenu.style.display = 'none';
        button.classList.remove('active');
    }

    setTimeout(() => setInitialFocus(), 100);
}

function toggleDoor(doorIndex) {
    alt.emit('toggleDoor', doorIndex);
}

function toggleSeat(seatIndex) {
    alt.emit('toggleSeat', seatIndex);
}

function repairVehicle() {
    alt.emit('repairVehicle');
}

function spawnCustomVehicle() {
    const input = document.getElementById('vehicleInput').value;
    if (input.trim()) {
        alt.emit('spawnVehicle', input.trim().toLowerCase());
    } else {
        alert("Bitte einen Fahrzeugnamen eingeben!");
    }
}

/*function setTime() {
    const input = document.getElementById('timeInput').value;
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):([0-5][0-9])$/;

    if (!timeRegex.test(input)) {
        alert("Ungültiges Format. Bitte HH:MM eingeben.");
        return;
    }

    const [hour, minute] = input.split(':').map(Number);
    alt.emit('setTimeFromUI', hour, minute); // ← das ist jetzt richtig
}


function setTimePreset(hour, minute) {
    console.log('[WebView] setTimePreset aufgerufen mit:', hour, minute);
    if (typeof alt !== 'undefined') {
        alt.emit('setTimeFromUI', hour, minute);
    }
}*/

function giveAllWeapons() {
    if (typeof alt !== 'undefined') {
        alt.emit('giveAllWeapons');
    }
}

// Initialanzeige aktualisieren
function updateClientTimeLabel() {
    const label = document.getElementById('clientTimeLabel');
    label.textContent = `${currentClientHour.toString().padStart(2, '0')}`;
    if (typeof alt !== 'undefined') {
        alt.emit('clientTime:change', currentClientHour);
    }
}

function changeHour(delta) {
    currentClientHour += delta;
    if (currentClientHour < 0) currentClientHour = 23;
    if (currentClientHour > 23) currentClientHour = 0;
    updateClientTimeLabel();
}

function updateWeatherLabel() {
    const label = document.getElementById('clientWeatherLabel');
    const weather = weatherTypes[currentWeatherIndex];
    label.textContent = weather;

    if (typeof alt !== 'undefined') {
        alt.emit('clientWeather:change', weather);
    }
}

function changeWeather(direction) {
    currentWeatherIndex += direction;

    if (currentWeatherIndex < 0) {
        currentWeatherIndex = weatherTypes.length - 1;
    } else if (currentWeatherIndex >= weatherTypes.length) {
        currentWeatherIndex = 0;
    }

    updateWeatherLabel();
}

alt.on('initClientTimeWeather', (hour, weather) => {
    currentClientHour = hour;
    currentWeatherIndex = weatherTypes.indexOf(weather);
    if (currentWeatherIndex === -1) currentWeatherIndex = 0;

    updateClientTimeLabel();
    updateWeatherLabel();
});


