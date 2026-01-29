/* ===============================
   1. SETUP & INITIALIZATION
   1. ການຕັ້ງຄ່າ ແລະ ການໃຊ້ງານເລີ່ມຕົ້ນ
================================ */

/* ດຶງຂ້້ມູນການແຕ້ມຮຼບ canvas ຂອງຫນ້າ game */
const gameCanvas = document.getElementById('gameCanvas');
const ctx = gameCanvas.getContext('2d');

/* ດຶງຊື່ຜຼ້ເລ່ນມາສະແດງໃນຫນ້າ game */
const displayNameElement = document.getElementById('displayName');

/* ອ່ານຄ່າທີ່ສົ່ງມາທາງ URL ເພື່ອມາສະແດງໃນຫນ້າ game */
const urlParams = new URLSearchParams(window.location.search);

/* ຮັບຄ່າ ຊື່ ແລະ ສີ */
const playerColor1 = urlParams.get('fcl1') || '#FF0000';
const playerColor2 = urlParams.get('fcl2') || '#FFFFFF';
const nameInput = urlParams.get('name');

/* ຕວດສອບວ່າມີການສົ່ງຊື່ມາບໍ່ ເພື່ອປ້ອງກັນຄວາມຜິດພາດ ຖ້າບໍ່ມີ ຈະສະແດງ ຊື່ "Name Player" ໃນຫນ້າ game */
if (displayNameElement) {
    displayNameElement.textContent = nameInput ? decodeURIComponent(nameInput) : "Name Player";
}

let animationId;            /* ໃຊ້ເກັບຄ່າ ID ຂອງການແຕ້ມຮຼບ ເພື່ອສັ່ງຢຸດແຕ້ມເວລາຈົບເກມ */
let isPaused = false;       /* ໃຊ້ຕວດສອບວ່າຕອນນີ້ຜູ້ເລ່ນກົດ "ຫຍຸດເກມ" ຢູ່ຫຼືບໍ່ */
let isGameOver = false;     /* ໃຊ້ຕວດສອບວ່າຕອນນີ້ຜູ້ເລ່ນ "ຕາຍຈົນຈົບເກມ" ຫຼືຍັງ */
let score = 0;              /* ຄະແນນປັດຈູບັນ ເລີ່ມຕົ້ນທີ່ 0  */
let lives = 3;              /* ເລືອດ ຫຼື ຊີວິດຜູ້ເລ່ນເລີ່ມຕົ້ນທີ່ 3 */
let frameCount = 0;         /* ໂຕນັບເຟຣມ ( ເອົາໄວ້ໃຊ້ຈັບຈັງຫວະການຍິງ ຫຼື ການເກີດຂອງສັດຕູ) */
let waveLevel = 1;          /* ດ່ານປັດຈຸບັນ ເລີ່ມຕົ້ນທີ່ 1 */

/* ===============================
   2. SYSTEMS: ENTITIES & VARIABLES
   2. ລະບົບ: ຕົວລະຄອນ ແລະ ຕົວແປລ
================================ */
let boss = null;            /* ເກັບຂໍ້ມູນ boss ໄວ້ຈົນກວ່າຈະຮອດດ່ານ */
let powerUps = [];          /* ສ້າງ Array ວ່າງໆໄວ້ເກັບ ໄອເທມ ເມື່ອສັດຕູຕາຍ ແລ້ວດອບໄອເທມລົງມາ ຂໍ້ມູນຈະຖືກເພິ່ມເຂົ້າມາໃນນີ້ */
let powerUpTimer = 0;       /* ຕົວນັບເວລາເມື່ອມີການໃຊ້ໄອເທມ */
const bullets = [];         /* Array ທີ່ເກັບກະສຸນຂອງຜູ້ເລ່ນ */
const enemyBullets = [];    /* Array ທີ່ເກັບກະສຸນຂອງສັດຕູ */
const enemies = [];         /* Array ທີ່ເກັບຂໍ້ມູນຂອງສັດຕູໃນແຕ່ລະ Wave */
const hitEffects = [];      /* Array ທີ່ເກັບເອຟເຟັກ ເວລາກະສຸນ ກະທົບກະສັດຕູ */

const shipScale = 0.4;      /* ປັບຂະຫນາດຂອງຕົວຜູ້ເລ່ນເພື່ອໃຫ້ເຫມາະສົມ (0.4 ຄຶ 40% ຂອງຂະຫນາດຈິງ) */
const BASE_RADIUS = 62;     /* ຣັດສະຫມີຂອງຜູ້ເລ່ນ ໃຊ້ສຳລັບຄຳນວນການຊົນ ແລະ ການແຕ້ມ */

/* ກົດຫນ້າຕຳແຫນ່ງປັດບຸບັນ, ຄວາມໄວ ແລະ ຕຳແຫນ່ງທີ່ຈະເຄື່ອນທີ່ໄປ */
const player = { x: 0, y: 0, speed: 15, targetX: 0 };

/* ໃຊ້ຈົດຈຳສະຖານະຂອງການກົດປຸ່ມ */
const keys = { left: false, right: false };

/* ເອີ້ນໃຊ້ໄຟລ໌ສຽງ ສ້າງ Object ສຳລັບເກັບສຽງ */
const gameSounds = {
    shoot: new Audio('sounds/shoot.wav'),           // ຍິງກະສຸນ
    hitEnemy: new Audio('sounds/hit_enemy.wav'),    // ຍິງຖືກສັດຕູ
    hitPlayer: new Audio('sounds/hit_player.wav'),  // ສັດຕູຍິງຖືກຜູ້ເລ່ນ
    item: new Audio('sounds/item.wav'),             // ເກັບໄອເທມ
    bossSpawn: new Audio('sounds/boss_spawn.wav'),  // ບອທອອກມາ
    bossAngry: new Audio('sounds/boss_angry.wav'),  // ບອທເຂົ້າສູ່ Ragemode
    bossDie: new Audio('sounds/boss_explode.wav'),  // ບອທຕາຍ
    pause: new Audio('sounds/pause.wav'),           // ຫຍຸດເກມ
    gameOver: new Audio('sounds/game_over.wav')     // ຈົບເກມ
};

// ຟັງຊັ່ນຊ່ວຍເລ່ນສຽງ (ປ້ອງກັນການດີເລຍ໌ ເມື່ອສຽງເລ່ນຊໍ້າໆ)
function playSfx(sound) {
    sound.currentTime = 0; // ຍ້ອມເກມໄປເລີ່ມໃຫມ່ທັນທີ
    sound.play().catch(e => console.log("Audio Error:", e));
}

/* ຟັງຊັ່ນສຳລັບ (ຄຳນວນການຊົນລະຫວ່າງກະສຸນສັດຕູ ກັບ ຜູ້ເລ່ນ) ໂດຍເອົາຣັດສະຫມີ ມາຄູນກັບຕົວຄູນຂອງ ຂະຫນາດ(Scale) */
function getRadius() { return BASE_RADIUS * shipScale; }

/* ===============================
   3. HIGH SCORE SYSTEM
   3. ລະບົບເກັບຄະແນນສູງສຸດ
================================ */
function saveHighScore() {
    const currentTopScore = parseInt(localStorage.getItem('topScore') || '0');
    if (score > currentTopScore) {
        localStorage.setItem('topScore', score);
        localStorage.setItem('topPlayerName', decodeURIComponent(nameInput || "Pilot"));
    }
}

/* ===============================
   4. GAME ENGINE: LOGIC
   4. ການແຕ້ມຂອງຫນ້າ game
================================ */
/* ຟັງຊັ່ນ ປັບຂະຫນາດຫນ້າ ແລະ ຕຳແຫນ່ງຂອງຜູ້ເລ່ນ ໃຫ້ເຫມາະສົມຕາມທີ່ກຳນົດ */
function resizeCanvas() {
    gameCanvas.width = window.innerWidth;
    gameCanvas.height = window.innerHeight;
    player.x = gameCanvas.width / 2;
    player.y = gameCanvas.height - 80;
    player.targetX = player.x;
}

/* ຟັງຊັ່ນສ້າງສັດຕູ */
function spawnWave() {
    if (isPaused || isGameOver) return;     //ຕວດສອບວ່າ ຖ້າມີການຢຸດເກມ ຫຼື ຈົບເກມ ໃຫ້ຢຸດການເສກສັດຕູອອກມາ
    if (waveLevel % 5 === 0) {              //ເມື່ອເລ່ນຮອດທຸກໆ 5 ດ່ານ ຈະເປັນການ ເສກບອທ ມາແທນ (5,10,15,...)
        playSfx(gameSounds.bossSpawn); // ສຽງບອທເກີດ
        /* ການສ້າງບອທ */
        boss = {
            x: gameCanvas.width / 2, y: -200, targetY: 180,                 //ຕຳແຫນ່ງຂອງບອທ
            hp: 800 + (waveLevel * 100), maxHp: 800 + (waveLevel * 100),    //ເລືອດຂອງບອທ
            radius: 90, speed: 3, moveDir: 1,                               //ການເຄື່ອນທີ່
            attackPattern: 0, patternTimer: 0, spiralAngle: 0               //ການໂຈມຕີ
        };
        return;
    }
    /* ຫາກບໍ່ແມ່ນດ່ານບອທ ຈະເປັນການຣັນລູກນ້ອງອອກມາແທນ */
    const enemyBaseSpeed = 3 + (waveLevel * 0.3);           //ທູກໆດ່ານຈະເພິ່ມຄວາມໄວຂື້ນ    
    const spacing = gameCanvas.width / 13;                  //ແບ່ງຄວາມກວ້າງຂອງຈໍເປັນ 13 ສ່ວນ ເພື່ອໃຫ້ສັດຕູຢືນລຽນກັນເປັນລະບຽບ
    for (let row = 0; row < 3; row++) {                     //ສ້າງສັດຕູເປັນ 3 ແຖວ
        for (let col = 1; col <= 12; col++) {               //ແຕ່ລະແຖວມີ 12 ໂຕ
            enemies.push({
                originX: col * spacing, x: col * spacing,                       //ຕຳແຫນ່ງເລິ່ມຕົ້ນ
                y: -50 - (row * 150), radius: 22,                               //ກົດນົດຄວາມຫ່າງໄລຍະທີ່ສັດຕູລອຍລົງມາ
                speed: enemyBaseSpeed, targetY: 50 + (row * 60),                //ກົດນົດຈຳຢຸດເວລາສັດຕູລອຍລົງມາ
                isPositioned: false, isBackRow: row === 0,                      //ເຊັກວ່າສັດຕຸເປັນແຖວແລກບໍ່ ຖ້າແມ່ນໃຫ້ຍ້າຍໄປມາຊ້າຍຂວາ
                shootProbability: Math.min(0.005 + (waveLevel * 0.001), 0.03)   //ໂອກາດຍິ່ງສຸ່ມ ເພິ່ມຂື້ນທຸກໆ 3%
            });
        }
    }
}

/* ຟັງຊັ່ນ ຄຳນວນຕຳແຫນ່ງ ແລະ ການປ່ຽນແປງທູກຢ່າງກ່ອນສ້າງລົງຫນ້າຈໍ */
function update() {
    //ຈັດການສະຖານະ ແລະ ເວລາ
    if (isPaused || isGameOver) return;     //ຖ້າຢຸດການ ຫຼື ຈົບເກມໃຫ້ຢຸດການເຮັດວຽກທັນທີ່
    frameCount++;                           //ນັບຈຳນວນເຟຣມເຣດທີ່ຜ່ານໄປ(ໃຊ້ຈັບຈັງຫວະການເຄື່ອນທີ່ ແລະ ການຍິງ)
    if (powerUpTimer > 0) powerUpTimer--;   //ຖ້າໄດ້ໄອເທມໃຫ້ລົດເວລາລົງເລື່ອຍໆ

    //ການຄວບຄຸມການເຄື່ອນທີ່ຂອງຜູ້ເລ່ນ Movement
    if (keys.left) player.targetX -= player.speed;      //ເລື່ອນໄປຊ້າຍ
    if (keys.right) player.targetX += player.speed;     //ເລື່ອນໄປຂວາ
    player.targetX = Math.max(40, Math.min(gameCanvas.width - 40, player.targetX));     //ປ້ອງກັນບໍ່ໃຫ້ໄປເກີນຂອບ
    player.x += (player.targetX - player.x) * 0.2;      //ລະບົບ Easing ເຮັດໃຫ້ຜູ້ເລ່ນເຄື່ອນໄຫວແບບສະມູທ

    //ການຈັດການວັດຖູພຸ່ງມາ
    //ກະສຸນຜູ້ເລ່ນ
    bullets.forEach((b, i) => {
        b.x += b.vx; b.y += b.vy;
        if (b.y < -50 || b.x < -50 || b.x > gameCanvas.width + 50) bullets.splice(i, 1);
    });

    //ກະສຸນສັດຕູ
    enemyBullets.forEach((eb, i) => {
        eb.x += eb.vx || 0; eb.y += eb.vy || 5;
        if (eb.y > gameCanvas.height + 50 || eb.x < -50 || eb.x > gameCanvas.width + 50) enemyBullets.splice(i, 1);
    });

    //ໄອເທມເສິມ
    powerUps.forEach((p, i) => {
        p.y += p.vy;
        if (p.y > gameCanvas.height) powerUps.splice(i, 1);
    });

    //ຕວດສອບວ່າມີບອທຫຼື້ບໍ່
    if (boss) updateBossLogic();

    //ຕວດສອບການເຮັດວຽກຂອງສັດຕູ
    enemies.forEach((e) => {
        if (!e.isPositioned) {      //ກຳຕຳແຫນ່ງ
            e.y += e.speed;         //ໃຫ້ສັດຕູບິນລົງມາຕາມແນວຕັ້ງ
            if (e.y >= e.targetY) e.isPositioned = true;    //ເມື່ອບິນລົງມາເຖິງບ່ອນທີ່ກຳນົດແລ້ວເຂົ້າສູ່ສະຖານະທຳງານ

        } else {                    //ກໍານົດການເຄື່ອນໄຫວ
            //ກຳນົດໃຫ້ສັດຕູຍ້າຍໄປມາ
            if (e.isBackRow) e.x = e.originX + Math.sin(frameCount * (0.05 + waveLevel*0.005)) * 60;
            //ການໂຈມຕີແບບສຸ່ມ
            if (Math.random() < e.shootProbability) {
                enemyBullets.push({ x: e.x, y: e.y + 20, vx: 0, vy: 5 + waveLevel * 0.2, color: "#FF0000" });
            }
        }
    });

    //ຕວດສອບ2ເງື່ອນໄຂ(ສັດຕູຕາຍຫມົດຫຼືຍັງ)(ມີບອທຢູ່ຫຼືບໍ່) ຖ້າຄົບເງື່ອນໄຂ ເກມຈະເພີ່ມ waveຂື້ນ ແລະ ສາມາດສັດໃຫມ່ທີ່ຍາກກວ່າເກົ່າ
    if (enemies.length === 0 && !boss) { 
        waveLevel++; 
        spawnWave(); }

    //ເອຟເຟັກຕອນຖືກຍິງ 
    hitEffects.forEach((he, i) => {
        he.r += 4;
        he.a -= 0.05;
        if (he.a <= 0) hitEffects.splice(i, 1);
    });

    //ຕວດສອບການຊົນ ເຊັ່ນ(ກະສຸນຜູ້ເລ່ນຖືກສັດຕູບໍ່), (ກະສຸນສັດຕູຖືກຜູ້ເລ່ນບໍ່)
    checkCollisions();
}

//ຟັງຊັ່ນຄວບຄຸມບອທ
function updateBossLogic() {
    //ໃຫ້ບອທບິນລົງມາເຖິງບ່ອນທີ່ກຳນົດໄວ້ກ່ອນຈື່ງເລີ່ມໂຈມຕີ
    if (boss.y < boss.targetY) { boss.y += 2; return; }
    //ນັບຈັງຫວະການໂຈມຕີຂອງບອທ
    boss.patternTimer++;
    //ຕວດສອບວ່າເລືອດຂອງບອທຕ່ຳກວ່າ40% ໃຫ້ເຂົ້າສູ່ Ragemode
    let isRage = boss.hp < boss.maxHp * 0.4;
    if (isRage && !boss.playedRageSound) { 
    playSfx(gameSounds.bossAngry); // ສຽງບອທ Ragemode
    boss.playedRageSound = true;    // ໃຫ້ດັງເທື່ອດຽວຕໍ່ຮອບ
}
    //Ragemode ເຮັດໃຫ້ບອທໂຈມຕີໄວຂື້ນ 3ເທົ່າ
    let attackSpeed = isRage ? 3 : 1;

    //ກຳນົດເວລາປຽ່ນທ່າໂຈມຕີຂອງບອທ
    //60 ເຟຣມຕໍ່ວິ / ປ່ຽນທຸກໆ 4 ວິ
    if (boss.patternTimer > 240) {
        boss.attackPattern = (boss.attackPattern + 1) % 3;  //ປ່ຽນວົນໄປເລື້ອຍໆ 0 -> 1 -> 2 -> 0
        boss.patternTimer = 0;  //ເມື່ອປ່ຽນການໂຈມຕີແລ້ວນັບເວລາ 0 ໃຫມ່ທຸກຄັ້ງ
    }

    //ທ່າໂຈມຕີແບບ 0 (Spiral Attack)
    if (boss.attackPattern === 0) {
        //ປ່ຽນອົງສາການຍິງໄປເລຶ້ອຍໆ
        boss.spiralAngle += 0.2 * attackSpeed;
        //ຈັງຫວະ ການປ່ອຍກະສຸນ (ໂຫມດປົກກະຕິ 8ເຟຣມຕໍ່ວິ), (Ragemode 2ເຟຣມຕໍ່ວິ)
        if (frameCount % (isRage ? 2 : 8) === 0) {
            //ສ້າງກະສຸນດ້ວຍຄະນິດສາດ ກຳນົດທິດທາງແລະຄວາມໄວດ້ວຍ cos&sin
            enemyBullets.push({
                x: boss.x, 
                y: boss.y, 
                vx: Math.cos(boss.spiralAngle) * 5, 
                vy: Math.sin(boss.spiralAngle) * 5, 
                color: "#ff00ff" 
            });
        }

    //ທ່າໂຈມຕີແບບ 1 (Target & Spread Attack)
    } else if (boss.attackPattern === 1) {
        //ກຳນົດການຍິງເປັນຊຸດ (ໂຫມດປົກກະຕິ 60ເຟຣມຕໍ່ວິ), (Ragemode 20ເຟຣມຕໍ່ວິ)
        if (boss.patternTimer % (isRage ? 20 : 60) === 0) {
            //ກໍານົດການໂຈມຕີລ໋ອກເປົ້າຜູ້ເລ່ນ
            let angle = Math.atan2(player.y - boss.y, player.x - boss.x);
            //ລູບຂອງກະສຸນທີ່ຍິງໃສ່ຜູ້ເລ່ນ ຍິງອອກ3ລູກຕໍ່1ຄັ້ງ 
            for(let i = -0.2; i <= 0.2; i += 0.2) {
                //ສ້າງກະສຸນດ້ວຍຄະນິດສາດ ກຳນົດທິດທາງແລະຄວາມໄວດ້ວຍ cos&sin
                enemyBullets.push({ 
                    x: boss.x, 
                    y: boss.y, 
                    vx: Math.cos(angle+i) * 6, 
                    vy: Math.sin(angle+i) * 6, 
                    color: "#ff3300" });
            }
        }
    //ທ່າໂຈມຕີແບບ 2 (Strafe & Carpet Bombing)
    } else {
        //ການໂຈມຕີ ແລະ ການເຄື່ອນໄຫວຂອງບອທ (Ragemode ຄວາມໄວເພີ່ມຂື້ນ 2 ເທົ່າ)
        boss.x += boss.speed * boss.moveDir * (isRage ? 2 : 1);
        //ຕວດສອບຂອບຈໍເພື່ມບໍ່ໃຫ້ບອທຫລຸດຂອບຈໍ
        if (boss.x > gameCanvas.width - 150 || boss.x < 150) boss.moveDir *= -1;
        //ຈັງຫວະການຍິງ (ໂຫມດປົກກະຕິ 10ເຟຣມ), (Ragemode 5ເຟຣມ)
        if (frameCount % (isRage ? 5 : 10) === 0) {
            //ກະສຸນບໍ່ມີຄວາມແນ່ນອນພຸ່ງລົງມາດ້ວຍຄວາມໄວ 7px ຕໍ່ເຟຣມ
            enemyBullets.push({ 
                x: boss.x, y: 
                boss.y + 40, 
                vx: 0, 
                vy: 7, 
                color: "#00ffff" });
        }
    }
}

/* ===============================
   5. COLLISION DETECTION
   5. ລະບົບຕວດຈັບການກະທົບ
================================ */

//ຟັງຊັ່ນລົບໄອເທມອອກຈາກຫນ້າເມື່ອຜູ້ເກັບ ຫຼື ບໍ່ໄດ້ເກັບ
function checkCollisions() {
    for (let i = powerUps.length - 1; i >= 0; i--) {
        if (Math.hypot(player.x - powerUps[i].x, player.y - powerUps[i].y) < getRadius() + 20) {
            playSfx(gameSounds.item); // ເພີ່ມສຽງເກັບໄອເທມ
            powerUpTimer = 600;     //ເວລາໃຫ້ການໃຊ້ໄອເທມ 10ວິ (600 / 60 = 10)
            powerUps.splice(i, 1);
        }
    }

    //ຕວດສອບວ່າຜູ້ເລ່ນໂຈມຕີຖືກບອທບໍ່
    for (let i = bullets.length - 1; i >= 0; i--) {     //ຕວດສອບກະສຸນແຕ່ລະນັດທີ່ຍິງອອກໄປ(ທີ່ຍັງຢູ່ໃນຈໍ) ໂດຍໃຊ້ການນັບຖອຍຫລັງ i-- ເພື່ອໃຫ້ປອດໄພເວລາລົບກະສຸນທີ່ຖືກຍິງ
        let b = bullets[i];
        if (boss && Math.hypot(b.x - boss.x, b.y - boss.y) < boss.radius) {     //ຕວດສອບວ່າມີບອທບໍ່ ຖ້າບໍ່ມີໃຫ້ຂ້າມໄປ
            playSfx(gameSounds.hitEnemy); // ເພິ່ມສຽງກະສຸນກະທົບບອທ
            boss.hp -= 10;      //ລົດເລືອດບອທລົງ 10 ຫນ່ວຍ
            createHitEffect(b.x, b.y, "white");     //ສ້າງເອຟເຟກບ່ອນທີ່ກະສຸນກະທົບ
            createHitEffect(b.x, b.y, "red");       //ສ້າງເອຟເຟກບ່ອນທີ່ກະສຸນກະທົບ
            bullets.splice(i, 1);       //ລົບກະສຸນທັນທີເມື່ອມີການກະທົບ
            //ເມື່ອກຳຈັດບອທໄດ້
            if (boss.hp <= 0) { 
                playSfx(gameSounds.bossDie); // ເພີ່ມສຽງບອທຕາຍ
                // ສ້າງເອຟເຟັກລະເບີດກະຈາຍຮອບໆຕົວບອທ 10 ອັນ
                for(let i = 0; i < 10; i++) {
                    createHitEffect(
                        boss.x + (Math.random() - 0.5) * 100, 
                        boss.y + (Math.random() - 0.5) * 100, 
                        "orange"
                    );
                }
                score += 1000;      //ໄດ້ຄະແນນ 1000 ແຕ້ມ
                saveHighScore();    //ບັນທືກຄະແນນໃຫມ່ ຖ້າເປັນຄະແນນສູງສຸດໃຫມ່
                boss = null;        //ກຳຈັດບອທອອກຈາກຫນ່ວຍຄວາມຈຳ
                waveLevel++;        //ເພີ່ມດ່ານຂື້ນ
                spawnWave(); }      //ເສກສັດຕູຊຸດໃຫມ່ທັນທີ
            continue;       //ຍິງຖືກບອທແລ້ວໃຫ້ຂ້າມໄປເຊັກກະສຸນນັດຖັດໄປທັນທີ(ບໍ່ຕ້ອງເຊັກກັບສັດຕູທຳມະດາອີກ)
        }
        //ລະບົບຍິງສັດຕູທຳມະດາ ແລະ ດຣອປໄອເທມ
        for (let j = enemies.length - 1; j >= 0; j--) {     //ຕວດສອບວ່າທີ່ຍິງອອກມາຖືກສັດຕູໂຕໃດໃນຕອນນັ້ນຫຼືບໍ່
            if (Math.hypot(b.x - enemies[j].x, b.y - enemies[j].y) < 25) {      //ຕວດສອບໄລຍະຫ່າງລະຫວ່າງກະສຸນກັບສັດຕູ ຂອບເຂດ 25 px
                playSfx(gameSounds.hitEnemy); // ເພີ່ມສຽງສັດຕູລະເບີດ
                if (Math.random() < 0.12) powerUps.push({ x: enemies[j].x, y: enemies[j].y, vy: 3 });       //ລະບົບສຸ່ມດຣອປໄອເທມ ໂອກາດ 12 % ລອຍລົງມາຈາກຈຸດທີ່ສັດຕູຕາຍ ດ້ວຍຄວາມໄວ 3
                createHitEffect(enemies[j].x, enemies[j].y);        //ສ້າງເອຟເຟກລະເບິດ
                bullets.splice(i, 1); enemies.splice(j, 1);         //ລົບກະສຸນ ທີ່ຍິງຖືກ ແລະ ສັດຕູ ທີ່ຖືກຍິງໃນນັດດຽວ
                score += 10; break;     //ໄດ້ຄະແນນ 10 ແຕ້ມ
            }
        }
    }
    //ຕວດສອບວ່າຜູ້ເລ່ນຖືກໂຈກຕີຫຼືຍັງ
    for (let i = enemyBullets.length - 1; i >= 0; i--) {    //ຕວດສອບວ່າກະສຸນສັດຕູນທີ່ຍິງອອກມາຖືກຜູ້ເລ່ນຫຼຶບໍ່
        if (Math.hypot(enemyBullets[i].x - player.x, enemyBullets[i].y - player.y) < 20) {      //ຕວດສອບໄລຍະຫ່າງລະຫວ່າງກະສຸນສັດຕູ ກັບຜູ້ເລ່ນ ຂອບເຂດ 20 px
            lives--;        //ເມື່ອຖືກໂຈມຕີ ລົດຫົວໃຈລົງ 1 ດວງ
            playSfx(gameSounds.hitPlayer); // ເພີ່ມສຽງຜູ້ເລ່ນຖືກໂຈມຕີ
            createHitEffect(player.x, player.y, "red");     //ສ້າງເອຟເຟກລະເບິດ
            enemyBullets.splice(i, 1);      //ລົບກະສຸນທີ່ຍິງຖືກຜູ້ເລ່ນ
            //ເມື່ອຜູ້ເລ່ນຫົວໃຈຫມົດ
            if (lives <= 0) { 
                isGameOver = true;      //GameOver ທຸກຢ່າງໃນ update ຈະຢຸດທຳງານ
                playSfx(gameSounds.gameOver); // ສຽງຈົບເກມ
                stopAutoFire();         //ຢຸດການຍິງອັດຕະໂນມັດ
                saveHighScore();        //ບັນທືກຄະແນນລົງໃນເຄື່ອງ (localStorage) ທັນທີ
            }
        }
    }
}
//ຟັງຊັ່ນເອຟເຟກ ເຮັດວຽກຮ່ວມກັບ function update
function createHitEffect(x, y, color = "yellow") {
    /*
    createHitEffect(x, y, color = "yellow") ເປັນຄ່າເລີ່ມຕົ້ນ ແຕ່ຍອມໃຫ້ສົ່ງຄ່າອື່ນເຂົ້າມາໄດ້ ເຮັດໃຫ້ແຍກປະເພດຄວາມເສຍຫາຍໄດ້ຊັດເຈນ
    createHitEffect(x, y) -> ໄດ້ວົງກົມສີເຫລືອງ (ຍິງສັດຕູທົ່ວໄປ)
    createHitEffect(x, y, "white") -> ໄດ້ວົງກົມສີຂາວ (ຍິງບອທ)
    createHitEffect(x, y, "red") -> ໄດ້ວົງກົມສີແດງ (ຜູ້ເລ່ນຖືກຍິງ)
    */
    //ສ້າງວົງກົມຊ້ອນກັນ 2 ອັນ ຂະຫນາດຕ່າງກັນຫນ້ອຍນື່ງ
    hitEffects.push({ x, y, r: 10, a: 0.8, color: color });     //ຂອບສີຕາມປະເພດ
}

/* ===============================
   6. DRAWING & UI
   6. ການແຕ້ມ & ຫນ້າ UI
================================ */
//ຟັງຊັ່ນ ແຕ້ມລະບາຍສີ ວັດຖຸລົງເທິງຫນ້າຈໍ (Rendering)
function draw() {
    //ລົບພາບເກົ່າທັ້ງຫມົດ ເພາະເມື່ອວັດຖຸມີການຍ້າຍເພື່ອບໍ່ໃຫ້ເກີດການແຕ້ມຊ້ຳລາກຍາວໄປ
    ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

    //ແຕ້ມກະສຸນຜູ້ເລ່ນ
    bullets.forEach(b => {
        ctx.save();
        ctx.shadowBlur = 15;        
        ctx.shadowColor = "orange";
        ctx.translate(b.x, b.y);        //ຍ້າຍໄປຕາມຕຳແຫນ່ງຂອງກະສຸນ
        ctx.scale(1, 3); 
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, 2 * Math.PI); 
        ctx.fillStyle = "yellow";
        ctx.fill();
        ctx.restore();
    });
    //ແຕ້ມກະສຸນສັດຕູ
    enemyBullets.forEach(eb => {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = eb.color;
        ctx.translate(eb.x, eb.y);        //ຍ້າຍໄປຕາມຕຳແຫນ່ງຂອງກະສຸນ
        ctx.scale(1, 3);
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, 2 * Math.PI);
        ctx.fillStyle = eb.color;
        ctx.fill();
        ctx.restore();
    });
    //ເອຟເຟກລະເບີດ
    hitEffects.forEach(he => {
        ctx.save();
        ctx.globalAlpha = he.a;
        ctx.beginPath();
        ctx.arc(he.x, he.y, he.r, 0, 2 * Math.PI);
        ctx.fillStyle = he.color;
        ctx.fill();
        ctx.restore();
    });

    //ແຕ້ມບອທ
if (boss) {
    ctx.save();   
    //ຍ້າຍຕຳແຫນ່ວໄປຈຸດຕົງກາງຂອງບອທ
    ctx.translate(boss.x, boss.y);
    let bossScale = 0.5;            //ປັບຂະຫນາດບອທນ້ອຍລົງ 0,5/ເຄີ່ງນື່ງ
    ctx.scale(bossScale, bossScale); 
    ctx.translate(-200, -200);      //ຍ້ອນກັບໄປຈຸດເລີ່ມແຕ້ມ
    let isRage = boss.hp < boss.maxHp * 0.4;        //ຕວດສອບເລືອດບອທຕ່ຳກວ່າ 40 % ເຂົ້າສູ່ Ragemode
    let mainColor = isRage ? "red" : "orange";      //ສີໂຫມດ Normal: Orange, Ragemode: Red
    //ເງົາ
    ctx.shadowBlur = 20; 
    ctx.shadowColor = mainColor;
    //ໂຄງຫນ້າ
    ctx.beginPath(); 
    ctx.arc(200, 200, 150, 0, Math.PI * 2); 
    ctx.lineWidth = 5; 
    ctx.strokeStyle = mainColor; 
    ctx.stroke();
    ctx.fillStyle = "#202020"; 
    ctx.fill();
    //ຕາຊ້າຍ
    ctx.beginPath();
    ctx.moveTo(190, 230);
    ctx.lineTo(80, 140);
    ctx.bezierCurveTo(70, 170, 80, 230, 190, 230);
    ctx.closePath();
    ctx.lineWidth = 5; 
    ctx.strokeStyle = mainColor; 
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF"; 
    ctx.fill();
    //ຕາຂວາ
    ctx.beginPath();
    ctx.moveTo(210, 230);
    ctx.lineTo(320, 140);
    ctx.bezierCurveTo(330, 170, 320, 230, 210, 230);
    ctx.closePath();
    ctx.lineWidth = 5; 
    ctx.strokeStyle = mainColor; 
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF"; 
    ctx.fill();
    //ປາກ(ປັບຕາມໂຫມດ)
    ctx.beginPath();
    ctx.moveTo(75, 220);
    if (isRage) {
        //ປາກ Ragemode
        ctx.bezierCurveTo(100, 350, 300, 350, 325, 220);
        ctx.bezierCurveTo(220, 250, 180, 250, 75, 220);
    } else {
        //ປາກ Normalmode
        ctx.bezierCurveTo(140, 350, 260, 350, 325, 220);
        ctx.bezierCurveTo(220, 280, 180, 280, 75, 220);
    }
    ctx.closePath();
    ctx.lineWidth = 5; 
    ctx.strokeStyle = mainColor; 
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF"; 
    ctx.fill();

    //ລາຍເທິງຫນ້າບອທ(ສະເພາະ Ragemode)
    if (isRage) {
        ctx.beginPath();
        ctx.moveTo(230, 120);
        ctx.quadraticCurveTo(250, 90, 260, 120);
        ctx.moveTo(270, 100);
        ctx.quadraticCurveTo(250, 90, 260, 70);
        ctx.moveTo(240, 70);
        ctx.quadraticCurveTo(250, 90, 220, 100);
        ctx.lineWidth = 5; 
        ctx.strokeStyle = "red"; 
        ctx.stroke();
    }
    ctx.restore();
}
    //ແຕ້ມລູກນ້ອງ
    enemies.forEach(e => {
    ctx.save();
    ctx.translate(e.x, e.y);
    let color = e.isBackRow ? "#00ffff" : "#FF1515";
    ctx.shadowBlur = 20;
    ctx.shadowColor = color;
    //ສ່ວນໂຕ
    ctx.beginPath();
    ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.fillStyle = "#202020";
    ctx.fill();
    //ລູກຕາ
    ctx.beginPath();
    ctx.ellipse(0, 0, e.radius * 0.8, e.radius * 0.4, 0, 0, Math.PI * 1);
    ctx.fillStyle = "white";
    ctx.fill();
    //ມ່ານຕາ
    ctx.beginPath();
    ctx.arc(0, 0, e.radius * 0.2, 0, Math.PI * 1);
    ctx.fillStyle = "black";
    ctx.fill();

    ctx.restore();
});

    powerUps.forEach(p => {
    ctx.save();
    ctx.translate(p.x, p.y);
    
    //ແຕ້ມວົງແຫວນອ້ອມຮອບ ທີ່ຂະຫຍາຍໄປມາ
    let pulse = Math.sin(Date.now() / 200) * 5;
    ctx.beginPath();
    ctx.arc(0, 0, 15 + pulse, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#33cc33";
    ctx.stroke();

    //ແຕ້ມວົງກົມແກນກາງ
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#33cc33";
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();

    ctx.restore();
});

    drawGameCharacter(playerColor1, playerColor2);      //ແຕ້ມຍານຜູ້ເລ່ນ
    drawUI();                                           //ແຕ້ມ UI ຕ່າງໆ

    //ຄວບຄຸມສະຖານະຂອງເກມ
    if (isPaused) drawPauseMenu();                      //ຖ້າຜູ້ເລ່ນກົດຢຸດ ຈະແຕ້ມຫນ້າເມນູອອກມາ
    if (isGameOver) drawGameOverScreen();               //ຖ້າຜູ້ເລ່ນຕາຍ Gameover ຈະແຕ້ມຫນ້າ Gameover ສະແດງ Score
}

//ຟັງຊັ່ນ ແຕ້ມລະບາຍສີ UI ສ່ວນທີ່ສື່ສານກັບຜູ້ເລ່ນ (Score, Wave, Lives, Boss Health,...)
function drawUI() {
    ctx.save();
    //ສະແດງ ຄະແນນScore & ດ່ານWave
    ctx.fillStyle = "#ffffff"; 
    ctx.textAlign = "center"; 
    ctx.font = "bold 28px 'Noto Sans Lao', sans-serif";
    ctx.fillText(`SCORE : ${score}`, gameCanvas.width / 2, 40);
    ctx.font = "bold 20px 'Noto Sans Lao', sans-serif"; 
    ctx.fillText(`WAVE : ${waveLevel}`, gameCanvas.width / 2, 70);
    //ສະແດງ ຫົວໃຈLives
    ctx.textAlign = "left"; 
    ctx.fillText(`LIVES : ${"❤️".repeat(Math.max(0, lives))}`, 20, 40);

    //ສະແດງ ເວລາຂອງການໃຊ້ໄອເທມພິເສດ
    if (powerUpTimer > 0) { 
        ctx.fillStyle = "#00ff00"; 
        ctx.font = "bold 18px 'Noto Sans Lao', sans-serif";
        ctx.fillText(`SPREAD SHOT: ${(powerUpTimer / 60).toFixed(1)}s`, 20, 70); 
    }
    //ແຖບເລືອດບອທ
    if (boss) {
        const barWidth = 500;
        const healthWidth = (boss.hp / boss.maxHp) * barWidth;
        ctx.fillStyle = "rgba(0,0,0,0.5)"; 
        ctx.fillRect(gameCanvas.width/2 - barWidth/2, 75, barWidth, 10);
        ctx.fillStyle = boss.hp < boss.maxHp * 0.4 ? "#FF0000" :  //ເລືອດຫນ້ອຍກວ່າ 40%
                        boss.hp < boss.maxHp * 0.6 ? "#FF9100" :  //ເລືອດຫນ້ອຍກວ່າ 60%
                                                     "#00FF3C" ;  //ເລືອດ100%
        ctx.fillRect(gameCanvas.width/2 - barWidth/2, 75, healthWidth, 10);
        ctx.strokeStyle = "#ffffff"; 
        ctx.strokeRect(gameCanvas.width/2 - barWidth/2, 75, barWidth, 10);
    }
    ctx.restore();
}

//ຟັງຊັ່ນແຕ້ມຫນ້າຢຸດເກມ
function drawPauseMenu() {
    ctx.save();

    ctx.fillStyle = "rgba(0,0,0,0.7)"; 
    ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
    ctx.textAlign = "center";
    
    ctx.fillStyle = "#ffffff"; 
    ctx.font = "bold 48px 'Noto Sans Lao', sans-serif"; 
    ctx.fillText("PAUSED", gameCanvas.width / 2, gameCanvas.height / 2 - 60);

    ctx.font = "28px 'Noto Sans Lao', sans-serif"; 
    ctx.fillText("▶ Resume (Press R)", gameCanvas.width / 2, gameCanvas.height / 2);
    ctx.fillText("🏠 Back to Menu (Press B)", gameCanvas.width / 2, gameCanvas.height / 2 + 40);

    ctx.font = "24px 'Noto Sans Lao', sans-serif"; 
    ctx.fillText("▶ ເລ່ນຕໍ່ (ກົດ R)", gameCanvas.width / 2, gameCanvas.height / 2 + 90);
    ctx.fillText("🏠 ກັບຫນ້າເມນູ (ກົດ B)", gameCanvas.width / 2, gameCanvas.height / 2 + 130);

    ctx.restore();
}

//ຟັງຊັ່ນແຕ້ມຫນ້າຈົບເກມ
function drawGameOverScreen() {
    ctx.save();

    ctx.fillStyle = "rgba(0,0,0,0.85)"; 
    ctx.fillRect(0,0,gameCanvas.width, gameCanvas.height);
    ctx.textAlign = "center";
    
    ctx.fillStyle = "red"; 
    ctx.font = "bold 100px 'Noto Sans Lao', sans-serif";
    ctx.fillText("GAME OVER", gameCanvas.width/2, gameCanvas.height/2 - 50);

    ctx.fillStyle = "white"; 
    ctx.font = "28px 'Noto Sans Lao', sans-serif";
    ctx.fillText(`Final Score: ${score}`, gameCanvas.width/2, gameCanvas.height/2 + 20);
    
    const topScore = localStorage.getItem('topScore') || 0;
    ctx.fillStyle = "#FFD700";
    ctx.fillText(`High Score: ${topScore}`, gameCanvas.width/2, gameCanvas.height/2 + 60);

    ctx.fillStyle = "white"; 
    ctx.font = "24px 'Noto Sans Lao', sans-serif";
    ctx.fillText(`ຄະແນນປັດຈຸບັນ: ${score}`, gameCanvas.width/2, gameCanvas.height/2 + 120);
    
    ctx.fillStyle = "#FFD700";
    ctx.fillText(`ຄະແນນສູງສຸດ: ${topScore}`, gameCanvas.width/2, gameCanvas.height/2 + 160);
    
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Press 'B' to Return to Menu", gameCanvas.width/2, gameCanvas.height/2 + 220);
    ctx.fillText("ກົດ 'B' ເພື່ອກັບຄືນສູ່ຫນ້າເມນູ", gameCanvas.width/2, gameCanvas.height/2 + 260);

    ctx.restore();
}

//ຟັງຊັ່ນແຕ້ມຜູ້ເລ່ນ (ມີກາຍດຶງຄ່າສີ ເພື່ອປ່ຽນສີ)
function drawGameCharacter(fcl1, fcl2) {
    ctx.save();
    ctx.translate(player.x, player.y);      //ຍ້າຍຈຸດແຕ້ມຂອງຍານ
    ctx.scale(shipScale, shipScale);        //ປັບຂະຫນາດ
    ctx.translate(-200, -300);              //ຊົດເຊີຍຕຳແຫນ່ງ ເພື່ອໃຫ້ຍານ ຢູ່ຕົງກາງທີ່ກຳນົດ ບໍ່ອ່ຽງໄປທາງໃດທາງນື່ງ
    
    //ໄອພົນຂອງຍານອາວະກາດ
    ctx.save();
    ctx.beginPath(); 
    ctx.shadowBlur = 15; 
    ctx.shadowColor = "orange";
    ctx.moveTo(190,300); 
    ctx.lineTo(195,320); 
    ctx.lineTo(185,310);
    ctx.lineTo(185,330); 
    ctx.lineTo(175,320); 
    ctx.lineTo(165,340);
    ctx.lineTo(165,320); 
    ctx.lineTo(155,330); 
    ctx.lineTo(165,300);
    ctx.closePath(); 
    ctx.fillStyle = 'orange'; 
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(210,300); 
    ctx.lineTo(200,330); 
    ctx.lineTo(210,320);
    ctx.lineTo(210,340); 
    ctx.lineTo(220,320); 
    ctx.lineTo(225,350);
    ctx.lineTo(230,325); 
    ctx.lineTo(240,335); 
    ctx.lineTo(235,300);
    ctx.closePath(); 
    ctx.fillStyle = 'orange'; 
    ctx.fill();
    ctx.restore();

    //ຍານອາວະກາດ
    ctx.beginPath(); 
    ctx.moveTo(190,280); 
    ctx.lineTo(190,300); 
    ctx.lineTo(165,300);
    ctx.lineTo(165,260); 
    ctx.lineTo(75,260); 
    ctx.lineTo(200,120);
    ctx.lineTo(325,260); 
    ctx.lineTo(235,260); 
    ctx.lineTo(235,300);
    ctx.lineTo(210,300); 
    ctx.lineTo(210,280); 
    ctx.closePath(); 
    ctx.fillStyle = "gray"; 
    ctx.fill();

    ctx.beginPath(); 
    ctx.moveTo(90,290); 
    ctx.lineTo(200,150); 
    ctx.lineTo(310,290); 
    ctx.closePath(); 
    ctx.fillStyle = fcl2; 
    ctx.fill();

    ctx.beginPath(); 
    ctx.moveTo(130,270); 
    ctx.lineTo(200,70); 
    ctx.lineTo(270,270); 
    ctx.closePath(); 
    ctx.fillStyle = fcl1; 
    ctx.fill();

    ctx.save(); 
    ctx.translate(200, 200); 
    ctx.scale(1, 1.5); 
    ctx.beginPath(); 
    ctx.arc(0, 0, 30, 0, 2 * Math.PI); 
    ctx.fillStyle = '#5ce1e6'; 
    ctx.fill(); 
    ctx.restore();

    ctx.restore();
}

/* ===============================
   7. CONTROLS & SYSTEM
   7. ການຄວບຄຸມ & ລະບົບ
================================ */

//ຟັງຊັ່ນຄວບຄຸມການໂຈມຕີຂອງຜູ້ເລ່ນ
function shootBullet() {
    if (isPaused || isGameOver) return;     //ຢຸດການສ້າງກະສຸນ ເມື່ອມີການຢຸດເກມ ຫຼື ຈົບເກມ
    playSfx(gameSounds.shoot); // ເພີ່ມສຽງການຍິງ
    //ການໂຈມຕີເມື່ອເກັບໄອເທມພິເສດ
    if (powerUpTimer > 0) {     //ໃຊ້ໄອເທມ ຈົນກວ່າຈະຫມົດເວລາ
        bullets.push({ x: player.x, y: player.y - 20, vx: -4, vy: -15 });   //ຍິງອ່ຽງໄປທາງຊ້າຍ
        bullets.push({ x: player.x, y: player.y - 20, vx: 0, vy: -15 });    //ຍິງໄປຕົງກາງ
        bullets.push({ x: player.x, y: player.y - 20, vx: 4, vy: -15 });    //ຍິງອ່ຽງໄປທາງຂວາ
    //ເມື່ອໄອເທມພິເສດຫມົດ ກັບເປັນການໂຈມຕີທຳມະດາ
    } else {
        bullets.push({ x: player.x, y: player.y - 20, vx: 0, vy: -15 });    //ຍິງໄປຕົງກາງ
    }
}

//ການຍີງອັດຕະໂນມັດ
let autoFireTimer = null;   //ເຮັດຫນ້າທີ່ເປັນຕົວເກັບ id ຂອງການຈັບເວລາ ຖ້າເປັນ null ສະແດງວ່າຕອນນີ້ປືນບໍ່ໄດ້ຍິງຢູ່

//ຟັງຊັ່ນເລີ່ມຍິງ ຕວດສອບ if (!autoFireTimer) ເພື່ອປ້ອງກັນການຍິງຊັບຊ້ອນກັນ ເພື່ອບໍ່ໃຫ້ເກິດອາການເກມຄ້າງ | setInterval(shootBullet, 250) ຍິງອອກມາທຸກໆ 250 ms ຫຼື 4 ລູກ /ວິນາທີ
function startAutoFire() { if (!autoFireTimer) autoFireTimer = setInterval(shootBullet, 250); }

//ຟັງຊັ່ນຢຸດຍິງ ໃຊ້ clearInterval ເພື່ອຢຸດການເຮັດວຽກຂອງເວລາ ແລະ ຣີເຊັດກັບເປັນ null ເພື່ອໃຫ້ພ້ອມສຳລັບການເລີ່ມຍິງຄັ້ງຕໍ່ໄປ
function stopAutoFire() { clearInterval(autoFireTimer); autoFireTimer = null; }

//ຮັບຄຳສັ່ງຈາກຄີບອດ(keyboard)
document.addEventListener('keydown', e => {     //ເປັນການບອກໃຫ້ Browser ຕວດເຊັກວ່າ ຜູ້ເລ່ນກົດປຸ່ມໃດ ໃນຄີບອດ(keyboard)
    const key = e.key.toLowerCase();            //ປ້ອງກັນເວລາຜູ້ເລ່ນກົດ Caps Lock ຄ້າງ ( ບໍ່ວ່າຈະເປັນ A ຫຼື a ຈະຖືກນັບເປັນການກົດປຸ່ມ a )
    
    //ຄຳສັ່ງຢຸດເກມ ເປັນການຢຸດພາບ ແລະ ຢຸດລະບົບການຍິງ ເພື່ອບໍ່ໃຫ້ກະສຸນພຸງອອກມາຕອນທີ່ເກມຢຸດຢູ່
    if (key === 'escape' || key === 'p') {      //ການຢຸດເກມ ແມ່ນກົດ ປຸ່ມ Escape(esc) ຫຼື p
        playSfx(gameSounds.pause); // ສຽງກົດຢຸດເກມ
        //ຕວດສອບເມື່ອ Gameover ບໍ່ຄວນໃຫ້ຜູ້ເລ່ນເລີ່ມທັນທີ ຕ້ອງກັບຫນ້າເມນູກ່ອນ ເພື່ອປ້ອງກັນບໍ່ໃຫ້ Logic ຂອງເມນູທັບຊ້ອນກັນ
        if (!isGameOver) {
            /*  ຖ້າ isPaused ເປັນ true: ເອີ້ນໃຊ້ stopAutoFire() ທັນທີ (ຢຸດຍິງ)
                ຖ້າ isPaused ເປັນ false: ເອີ້ນໃຊ້ startAutoFire() (ກັບມາຍິງຕໍ່) */
            isPaused = !isPaused;   
            isPaused ? stopAutoFire() : startAutoFire();
        }
    }
    //ຄຳສັ່ງເລ່ນເກມຕໍ່ ເມື່ອຜູ້ເລ່ນກົດຢຸດເກມ ແລ້ວບໍ່ຢາກກົດປຸ່ມຢຸດຊໍ້າ ສາມາດກົດປຸ່ມ r ໄດ້ເພື່ອເປັນການເລ່ນເກມຕໍ່
    if (key === 'r' && isPaused && !isGameOver) {   //ຕວດສອບປຸ່ມທີ່ກົດຄຶ r ບໍ່(ຖ້າເກມເລ່ນປົກກະຕິແລ້ວກົດປຸ່ມ r ຈະບໍ່ເກີດຫຍັງຂື້ນ)|(ປ້ອງກັນບໍ່ໃຫ້ກົດປຸ່ມ r ເມື່ອ Gameover)
        //ເມື່ອກົດປຸ່ມ r ແລ້ວ isPaused ເປັນ false: ເອີ້ນໃຊ້ startAutoFire() (ກັບມາຍິງຕໍ່)
        isPaused = false;
        startAutoFire();
    }
    //ຄຳສັ່ງກັບຫນ້າເມນູ
    if (key === 'b') {      //ຕວດສອບປຸ່ມທີ່ກົດຄຶ b ບໍ່
        if (isPaused || isGameOver) {   //ຕວດສອບວ່າກົດໄດ້ສະເພາະຕອນ ຢຸດເກມ ຫຼື ຈົບເກມ ເທົ່ານັ້ນ(ເພື່ອປ້ອງກັນບໍ່ໃຫ້ຜູ້ເລ່ນຫລົງກົດອອກໂດຍບໍ່ໄດ້ຕັ້ງໃຈ)
            saveHighScore();            //ບັນທືກຄະແນນສູງສຸດໄວ້ໃນ localStorage ຂອງ Browser ເພື່ອໄປສະແດງຢູ່ຫນ້າເມນູ
            window.location.href = "index.html";    //ສົ່ງຜູ້ເລ່ນກັບໄປຫນ້າເມນູ
        }
    }
    //ຄຳສັ່ງເຄື່ອນຍ້າຍ ຊ້າຍ-ຂວາ
    if (key === 'arrowleft' || key === 'a') keys.left = true;   //ເມື່ອມີການກົດ ປຸ່ມ a ແລ້ວ '<=' ເປັນ true ຜູ້ເລ່ນຈະເຄື່ອນໄປດ້ານຊ້າຍ
    if (key === 'arrowright' || key === 'd') keys.right = true; //ເມື່ອມີການກົດ ປຸ່ມ d ແລ້ວ '=>' ເປັນ true ຜູ້ເລ່ນຈະເຄື່ອນໄປດ້ານຂວາ
});

//ການຢຸດຮັບຄຳສັ່ງເມື່ອຜູ້ເລ່ນຢົກນີ້ວອອກຈາກປຸ່ມ ເພື່ອປ້ອງກັນບໍ່ໃຫ້ຍານ ໄຫລ ຫຼື ຄ້າງໄປທາງດ້ານນັ້ນ
document.addEventListener('keyup', e => {
    const key = e.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a') keys.left = false;
    if (key === 'arrowright' || key === 'd') keys.right = false;
});

//ຄຳສັ່ງຮອງຮັບການຄວບຄຸມດ້ວບ ເມົາສ໌(mouse)
gameCanvas.addEventListener('mousemove', e => {     //ຄືການບອກໃຫ້ຕວດຈັບການເຄື່ອນໄຫວຂອງເມົາສ໌ ເມື່ອເຂົ້າມາໃນພື້ນທີ່ຂອງຫນ້າຈໍເກມ Canvas
    if (!isPaused && !isGameOver)       //ອານຸຍາດໃຫ້ ຍານ ເຄື່ອນຍ້າຍຕາມເມົາສ໌ ໄດ້ສະເພາະຕອນທີ່ເລ່ນຢູ່ ຖ້າຢຸດເກມ ຫຼື ຈົບເກມ ຍານຈະຖືກລ໋ອກບໍ່ວ່າເມົາສ໌ຈະຢູ່ໃສກໍຕາມ
        player.targetX = e.clientX - gameCanvas.getBoundingClientRect().left;   //ຄຳນວນການຄວບຄຸມຂອງເມົາສ໌
});

//ຟັງຊັ່ນການເຮັດວຽກຂອງເກມ
function gameLoop() {
    update();   //ຄຳນວນສິ່ງຕ່າງໆລ່ວງຫນ້າ ເຊັ່ນ:ຍານເຄື່ອນທີ່ໄປໃສ, ກະສຸນຖືກສັດຕູຫຼືຍັງ, ຄະແນນເພິ່ມຂື້ນບໍ່,...) ໂດຍທີ່ຜູ້ເລ່ນຍັງບໍ່ເຫັນການປ່ຽນແປງນີ້
    draw();     //ນຳຜົນລັບຈາກ update ມາແຕ້ມລົງໃນຫນ້າຈໍ ເຊັ່ນ: ຍານເຄື່ອນທີ່ໄປຕຳແຫນ່ງໃຫມ່,...)
    animationId = requestAnimationFrame(gameLoop);  //ເປັນການເອີ້ນໃຊ້ການທຳງານຊໍ້າໆຂອງ gameLoop
}

//ຄຳສັ່ງໂຫລດ ເປັນບອກ Browser ໃຫ້ຖ້າທຸກຢ່າງເຊັ່ນ: ຮູບ, ສຽງ, ຟອນພາສາ,...ໂຫລດແລ້ວກ່ອນ ແລ້ວຄ່ອນລັນຄຳສັ່ງຂ້າງໃນ ເພື່ອປ້ອງກັນປັນຫາພາບບໍ່ຂຶ້ນ ຫຼື ການຄ້າງ
window.addEventListener('load', () => {
    resizeCanvas();     //ປັບຂະຫນາດພື້ນທີ່ແຕ້ມຮູບໃຫ້ເຕັມຈໍ ຫຼື ຕາມກຳນົດ ທັນທີທີ່ເປີດເວັບ
    spawnWave();        //ເອີ້ນສັດຕູູຊຸດແລກອອກມາ
    startAutoFire();    //ຍິງອັດຕະໂນມັດ
    gameLoop();         //ເລິ່ມທຳງານເກມ ເພື່ອເລີ່ມການຄຳນວນ ແລະ ແຕ້ມຮູບເຟຣມແລກ
});
//ເມື່ອຜູ່ເລ່ນ ຫຍໍ້ຫນ້າ Browser ລົງ ຕົວເກມຈະເອີ້ນໃຊ້ຟັງຊັ່ນ resizeCanvas ທັນທີ ຕົວເກມຈະປັບຂະຫນາດຕາມ ເພື່ອບໍ່ໃຫ້ເກີດອາການພາບຫຼຸດຂອບ ຫຼື ເຫລືອພື້ນທີ່ວ່າງ
window.addEventListener('resize', resizeCanvas);