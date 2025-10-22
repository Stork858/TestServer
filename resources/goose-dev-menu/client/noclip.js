import * as alt from 'alt-client';
import * as native from 'natives';

alt.on('keyup', (key) => {
    if (key === 0x72) { // F3
        NoClip.toggle();
    }
});

class NoClip {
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
        NoClip.everyTick = alt.everyTick(NoClip.keyHandler);
        alt.log('NoClip aktiviert');
    }

    static stop() {
        if (!NoClip.enabled) return;
        NoClip.enabled = false;
        native.freezeEntityPosition(alt.Player.local.scriptID, false);
        alt.clearEveryTick(NoClip.everyTick);
        alt.log('NoClip deaktiviert');
    }

    static keyHandler() {
        let currentPos = alt.Player.local.pos;
        let speed = NoClip.speed;
        let rot = native.getGameplayCamRot(2);
        let dirForward = camVectorForward(rot);
        let dirRight = camVectorRight(rot);
        let slowMode = native.isDisabledControlPressed(0, 188); // < Taste gedrückt

        if (native.isDisabledControlPressed(0, 21)) speed *= 5; // SHIFT
        if (native.isDisabledControlPressed(0, 188)) speed *= 0.25; // < Taste für Langsam

        if (native.isDisabledControlPressed(0, 32))
            currentPos = addSpeed(currentPos, dirForward, speed);
        if (native.isDisabledControlPressed(0, 33))
            currentPos = addSpeed(currentPos, dirForward, -speed);
        if (native.isDisabledControlPressed(0, 34))
            currentPos = addSpeed(currentPos, dirRight, -speed, true);
        if (native.isDisabledControlPressed(0, 35))
            currentPos = addSpeed(currentPos, dirRight, speed, true);

        let zMod = 0;
        if (native.isDisabledControlPressed(0, 22)) zMod += speed; // Jump (Leertaste)
        if (native.isDisabledControlPressed(0, 36)) zMod -= speed; // Ctrl

        let newPos = new alt.Vector3(currentPos.x, currentPos.y, currentPos.z + zMod);

        if (!isSameVector(newPos, alt.Player.local.pos)) {
            alt.emitServer('noclip:setPos', newPos.x, newPos.y, newPos.z);
        }
        
        if (slowMode) speed *= 0.25;

    }
}

function addSpeed(vec1, vec2, speed, lateral = false) {
    return new alt.Vector3(
        vec1.x + vec2.x * speed,
        vec1.y + vec2.y * speed,
        lateral ? vec1.z : vec1.z + vec2.z * speed
    );
}

function camVectorForward(rot) {
    const r = degToRad(rot);
    return {
        x: Math.cos(r.z + Math.PI / 2),
        y: Math.sin(r.z + Math.PI / 2),
        z: Math.sin(r.x),
    };
}

function camVectorRight(rot) {
    const r = degToRad(rot);
    return {
        x: Math.cos(r.z),
        y: Math.sin(r.z),
        z: Math.sin(r.x),
    };
}

function degToRad(rot) {
    return {
        x: rot.x * (Math.PI / 180),
        y: rot.y * (Math.PI / 180),
        z: rot.z * (Math.PI / 180),
    };
}

function isSameVector(a, b) {
    return a.x === b.x && a.y === b.y && a.z === b.z;
}