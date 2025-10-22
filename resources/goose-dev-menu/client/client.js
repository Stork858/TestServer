import * as alt from 'alt-client';
import * as native from 'natives';
let webView = null;
let noclipView = null;
let hotkeyView = null;
let isMenuVisible = false;
let isHoldingM = false;
let savedTime = { hour: 12 };
let savedWeather = 'CLEAR';



alt.on('keydown', (key) => {
    if (key === 0x72) { // F3
        NoClip.toggle();
        showNoClipInfo();
    }
    if (key === 0x71 && webView) { // F2
        toggleCursor();
    }
    if (key === 0x73 ) { // F4
        toggleCursor();
        toggleMenu(); 
    }
    if (key === 0x71) { // F2
        repairVehicleHotKey();
    }
    if (key === 0x79) { // F10
        repairVehicleHotKey();  
    }
    if (key === 0x78) { // F9
        giveAllWeaponsHotKey()
    }
    
});

alt.everyTick(() => {
    if (isHoldingM) {
        const player = alt.Player.local;
        const [result, entity] = native.getEntityPlayerIsFreeAimingAt(player.scriptID);
        const isLookingAtVehicle = result && native.isEntityAVehicle(entity);
        const color = isLookingAtVehicle ? [0, 255, 0, 255] : [255, 255, 255, 255];
        native.drawRect(0.5, 0.5, 0.01, 0.01, ...color, false);
    }
});

alt.on('setVehiclePlateEmpty', (vehicle) => {
    if (vehicle && vehicle.valid) {
        native.setVehicleNumberPlateText(vehicle.scriptID, " ");
    }
});

function toggleCursor() {
    const visible = alt.isCursorVisible();
    alt.showCursor(!visible);
    alt.toggleGameControls(visible); // Controls nur sperren, wenn Cursor sichtbar wird
}

function showNoClipInfo() {
    if (!noclipView) {
        noclipView = new alt.WebView('http://resource/client/html/noclip.html');
        noclipView.emit('toggleNoclipOverlay', true);
    } else {
        noclipView.emit('toggleNoclipOverlay', NoClip.enabled);

        if (!NoClip.enabled) {
            noclipView.destroy();
            noclipView = null;
        }
    }
}

function showHotKeyInfo(message) {
    if (!hotkeyView) {
        hotkeyView = new alt.WebView('http://resource/client/html/hotkey_info.html');
        hotkeyView.emit('togglehotKeyInfo', true, message);
    } else {
        hotkeyView.emit('togglehotKeyInfo', true, message);
    }

    // Automatisch ausblenden nach 2 Sekunden
    alt.setTimeout(() => {
        if (hotkeyView) {
            hotkeyView.emit('togglehotKeyInfo', false, "");
        }
    }, 4000);
}


function repairVehicleHotKey() {
    const player = alt.Player.local;
    const vehicle = player.vehicle;
    if (!vehicle) return;

    native.setVehicleFixed(vehicle.scriptID);
    native.setVehicleDeformationFixed(vehicle.scriptID);
    native.setVehicleUndriveable(vehicle.scriptID, false);

    showHotKeyInfo("Fahrzeug repariert");

}

function giveAllWeaponsHotKey() {
    alt.emitServer('giveAllWeapons');
    showHotKeyInfo("Alle Waffen erhalten");

}


function toggleMenu() {

    if (!webView) {
        webView = new alt.WebView('http://resource/client/html/index.html');
        webView.focus();
        // Beim Öffnen: Zeit/Wetter an WebView senden
        webView.emit('initClientTimeWeather', savedTime.hour, savedWeather);

        //alt.showCursor(true);
        //alt.toggleGameControls(false);
        isMenuVisible = true;

        webView.on('toggleDoor', (doorIndex) => {
            const player = alt.Player.local;
            const vehicle = player.vehicle;
            if (!vehicle) return;

            const isOpen = native.getVehicleDoorAngleRatio(vehicle.scriptID, doorIndex) > 0.1;
            if (isOpen) {
                native.setVehicleDoorShut(vehicle.scriptID, doorIndex, false);
            } else {
                native.setVehicleDoorOpen(vehicle.scriptID, doorIndex, false, false);
            }
        });

        webView.on('toggleSeat', (seatIndex) => {
            const player = alt.Player.local;
            const vehicle = player.vehicle;
            if (!vehicle) return;

            native.taskWarpPedIntoVehicle(player.scriptID, vehicle.scriptID, seatIndex);
        });

        webView.on('spawnVehicle', (vehicleName) => {
            alt.emitServer('spawnVehicle', vehicleName);
        });

        webView.on('repairVehicle', () => {
            const player = alt.Player.local;
            const vehicle = player.vehicle;
            if (!vehicle) return;
        
            native.setVehicleFixed(vehicle.scriptID);
            native.setVehicleDeformationFixed(vehicle.scriptID);
            native.setVehicleUndriveable(vehicle.scriptID, false);
        });

        webView.on('giveAllWeapons', () => {
            alt.emitServer('giveAllWeapons');
        });
        
        webView.on('clientTime:change', (hour) => {
            savedTime = { hour };
            native.setClockTime(hour, 0, 0);
        });
        
        webView.on('clientWeather:change', (weatherName) => {
            savedWeather = weatherName;
            native.setWeatherTypeNowPersist(weatherName);
            native.setWeatherTypeNow(weatherName);
            native.setOverrideWeather(weatherName);
        });
        

    } else {
        webView.destroy();
        webView = null;
        alt.showCursor(false);
        alt.toggleGameControls(true);
        isMenuVisible = false;
    }
}


//Noclip
export default class NoClip {
    static enabled = false;
    static speed = 3.0;
    static everyTick = null;

    static toggle() {
        NoClip.enabled ? NoClip.stop() : NoClip.start();
    }

    static start() {
        if (NoClip.enabled) return;
        NoClip.enabled = true;
        native.freezeEntityPosition(alt.Player.local.scriptID, true);
        this.everyTick = alt.everyTick(NoClip.keyHandler);
    }
    static stop() {
        if (!NoClip.enabled) return;
        NoClip.enabled = false;
        native.freezeEntityPosition(alt.Player.local.scriptID, false);
        alt.clearEveryTick(this.everyTick);
    }

    static KEYS = {
        FORWARD: 32,
        BACKWARD: 33,
        LEFT: 34,
        RIGHT: 35,
        UP: 22,
        DOWN: 36,
        SHIFT: 21,
    };
    static keyHandler() {
        let currentPos = alt.Player.local.pos;
        let speed = NoClip.speed;
        let rot = native.getGameplayCamRot(2);
        let dirForward = camVectorForward(rot);
        let dirRight = camVectorRight(rot);

        if (native.isDisabledControlPressed(0, NoClip.KEYS.SHIFT))
            speed = speed * 5;

        if (native.isDisabledControlPressed(0, NoClip.KEYS.FORWARD))
            currentPos = addSpeedToVector(currentPos, dirForward, speed);
        if (native.isDisabledControlPressed(0, NoClip.KEYS.BACKWARD))
            currentPos = addSpeedToVector(currentPos, dirForward, -speed);
        if (native.isDisabledControlPressed(0, NoClip.KEYS.LEFT))
            currentPos = addSpeedToVector(currentPos, dirRight, -speed, true);
        if (native.isDisabledControlPressed(0, NoClip.KEYS.RIGHT))
            currentPos = addSpeedToVector(currentPos, dirRight, speed, true);
        let zModifier = 0;
        if (native.isDisabledControlPressed(0, NoClip.KEYS.UP))
            zModifier += speed;
        if (native.isDisabledControlPressed(0, NoClip.KEYS.DOWN))
            zModifier -= speed;

        if (
            !isVectorEqual(
                new alt.Vector3(
                    currentPos.x,
                    currentPos.y,
                    currentPos.z + zModifier
                ),
                alt.Player.local.pos
            )
        )
            alt.emitServer(
                "noclip:setPos",
                currentPos.x,
                currentPos.y,
                currentPos.z + zModifier
            );
    }
}

function addSpeedToVector(vector1, vector2, speed, lr = false) {
    return new alt.Vector3(
        vector1.x + vector2.x * speed,
        vector1.y + vector2.y * speed,
        lr === true ? vector1.z : vector1.z + vector2.z * speed
    );
}

function camVectorForward(camRot) {
    let rotInRad = {
        x: camRot.x * (Math.PI / 180),
        y: camRot.y * (Math.PI / 180),
        z: camRot.z * (Math.PI / 180) + Math.PI / 2,
    };

    let camDir = {
        x: Math.cos(rotInRad.z),
        y: Math.sin(rotInRad.z),
        z: Math.sin(rotInRad.x),
    };

    return camDir;
}

function camVectorRight(camRot) {
    let rotInRad = {
        x: camRot.x * (Math.PI / 180),
        y: camRot.y * (Math.PI / 180),
        z: camRot.z * (Math.PI / 180),
    };

    var camDir = {
        x: Math.cos(rotInRad.z),
        y: Math.sin(rotInRad.z),
        z: Math.sin(rotInRad.x),
    };

    return camDir;
}

function isVectorEqual(vector1, vector2) {
    return (
        vector1.x === vector2.x &&
        vector1.y === vector2.y &&
        vector1.z === vector2.z
    );
}
