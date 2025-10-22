import * as alt from 'alt-server';


let time = {
    hour: 12,
    minute: 0,
    second: 0
};

let msperminute = 1000;

const weapons = [
    "dagger",
    "bat",
    "bottle",
    "crowbar",
    "flashlight",
    "golfclub",
    "hammer",
    "hatchet",
    "knuckle",
    "knife",
    "machete",
    "switchblade",
    "nightstick",
    "wrench",
    "battleaxe",
    "poolcue",
    "stone_hatchet",
    "pistol",
    "pistol_mk2",
    "combatpistol",
    "appistol",
    "stungun",
    "pistol50",
    "snspistol",
    "snspistol_mk2",
    "heavypistol",
    "vintagepistol",
    "flaregun",
    "marksmanpistol",
    "revolver",
    "revolver_mk2",
    "doubleaction",
    "raypistol",
    "microsmg",
    "smg",
    "smg_mk2",
    "assaultsmg",
    "combatpdw",
    "machinepistol",
    "minismg",
    "raycarbine",
    "pumpshotgun",
    "pumpshotgun_mk2",
    "sawnoffshotgun",
    "assaultshotgun",
    "bullpupshotgun",
    "musket",
    "heavyshotgun",
    "dbshotgun",
    "autoshotgun",
    "assaultrifle",
    "assaultrifle_mk2",
    "carbinerifle",
    "carbinerifle_mk2",
    "advancedrifle",
    "specialcarbine",
    "specialcarbine_mk2",
    "bullpuprifle",
    "bullpuprifle_mk2",
    "compactrifle",
    "mg",
    "combatmg",
    "combatmg_mk2",
    "gusenberg",
    "sniperrifle",
    "heavysniper",
    "heavysniper_mk2",
    "marksmanrifle",
    "marksmanrifle_mk2",
    "rpg",
    "grenadelauncher",
    "grenadelauncher_smoke",
    "minigun",
    "firework",
    "railgun",
    "hominglauncher",
    "compactlauncher",
    "rayminigun",
    "grenade",
    "bzgas",
    "smokegrenade",
    "flare",
    "molotov",
    "stickybomb",
    "proxmine",
    "snowball",
    "pipebomb",
    "ball",
  ];

alt.on('playerConnect', (player) => {
    player.model = 'mp_m_freemode_01';
    player.spawn(0, 0, 72, 0);
    makePlayerInvincible(player);
    alt.setTimeout(() => {
        alt.emitClient(player, 'syncTime', time, msperminute);
    }, 1000);
});

alt.onClient('spawnVehicle', (player, vehicleName) => {
    try {
        const pos = player.pos;
        const vehicle = new alt.Vehicle(vehicleName, pos.x + 2, pos.y, pos.z, 0, 0, 0);
        //player.setIntoVehicle(vehicle, 1); // Fahrerplatz
        // Kennzeichen leer setzen
        alt.emitClient(player, 'setVehiclePlateEmpty', vehicle);
        alt.log(`Fahrzeug ${vehicleName} für ${player.name} gespawnt.`);
    } catch (err) {
        alt.logWarning(`Fehler beim Spawnen von Fahrzeug ${vehicleName}`);
        player.send(`Fahrzeug ${vehicleName} konnte nicht gespawnt werden.`);
    }
});

alt.onClient("noclip:setPos", (player, x, y, z) => {
    player.pos = new alt.Vector3(x, y, z);
});

alt.onClient('giveAllWeapons', (player) => {
    for (let weapon of weapons) {
        try {
            const hash = alt.hash(`weapon_${weapon}`);
            player.giveWeapon(hash, 500, true);
        } catch (err) {
            console.warn(`Fehler bei ${weapon}: ${err.message}`);
        }
    }

    alt.log(`[WAFFEN] ${player.name} hat alle Waffen erhalten.`);
});


// Wenn Spieler im UI Zeit setzt
alt.onClient('changeCurrentTime', (player, hour, minute, second = 0) => {
    if (
        typeof hour !== 'number' ||
        typeof minute !== 'number' ||
        hour < 0 || hour > 23 || minute < 0 || minute > 59
    ) {
        alt.logWarning(`${player.name} hat ungültige Zeit gesetzt.`);
        return;
    }

    time.hour = hour;
    time.minute = minute;
    time.second = second;

    alt.log(`[Zeit] ${player.name} hat Zeit geändert auf ${hour}:${minute}:${second}`);
    for (const p of alt.Player.all) {
        alt.emitClient(p, 'syncTime', time, msperminute);
    }
});

// Zeit „laufen lassen“
alt.setInterval(() => {
    time.minute += 1;
    if (time.minute >= 60) {
        time.minute = 0;
        time.hour = (time.hour + 1) % 24;
    }
}, msperminute);


function makePlayerInvincible(player) {
    player.invincible = true;            // Basis-Unverwundbarkeit
    player.health = 200;                 // Volle Gesundheit
    player.armour = 100;                 // Optional: Rüstung
    player.setStreamSyncedMeta('noDamage', true); 

    // wiederholt sicherstellen das der Spieler geschützt bleibt
    alt.setInterval(() => {
        if (!player || !player.valid) return;

        if (player.health < 200) player.health = 200;
        if (player.armour < 100) player.armour = 100;
    }, 3000); // alle 3 Sekunden refresh
}
