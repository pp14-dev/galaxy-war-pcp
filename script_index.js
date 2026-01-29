/* ຮັບຄ່າຈາກຫນ້າ Index */
const nameInput = document.getElementById('playerNameInput');
const nameDisplay = document.getElementById('displayName');
const startButton = document.getElementById('startButton');
const fcl1Input = document.getElementById("fcl1Input");
const fcl2Input = document.getElementById("fcl2Input");

// ສ້າງຕົວແປສຽງໃນຫນ້າເມນູ
const startSound = new Audio('sounds/start.wav');

function playStartSfx() {
    startSound.currentTime = 0;
    // ປັບຄວາມແຮງຂອງສຽງ (0.0 - 1.0)
    startSound.volume = 0.8; 
    startSound.play().catch(e => console.log("Audio Error:", e));
}

/* ລະບົບປ່ຽນຊື່ຜູ້ເລ່ນ Real-time */
function updatePlayerName() {
    const playerName = nameInput.value;
    if (playerName.trim() !== "") {
        nameDisplay.textContent = playerName;
    } else {
        nameDisplay.textContent = 'Name Player';
    }
}
nameInput.addEventListener('input', updatePlayerName);

/* ລະບົບເລີ່ມເກມ ເມື່ອກົດປຸ່ມ Start Game */
startButton.addEventListener('click', () => {
    const playerName = nameInput.value.trim();
    const color1 = fcl1Input.value;
    const color2 = fcl2Input.value;
    
    /* ຫາກຜູ້ເລ່ນບໍ່ໃສ່ຊື່ ລະບົບຈະຂື້ນເຕືອນ */
    if (playerName === "") {
        alert("ກະລຸນາໃສ່ຊື່ຜູ້ເລ່ນ!");
        return;
    }

    // --- 1. ເລີ່ມຫຼິ້ນສຽງທັນທີ ---
    playStartSfx();

    /* ລະບົບການດຶງສີ ແລະ ຊື່ */
    const encoded_Name = encodeURIComponent(playerName);
    const encoded_color1 = encodeURIComponent(color1);
    const encoded_color2 = encodeURIComponent(color2);

    // --- 2. ໃຊ້ setTimeout ເພື່ອລໍຖ້າໃຫ້ສຽງດັງກ່ອນແລ້ວຈຶ່ງປ່ຽນໜ້າ ---
    startButton.disabled = true; // ປ້ອງກັນການເລ່ນຊໍ້າ
    startButton.textContent = "Loading...";

    setTimeout(() => {
        window.location.href = `game.html?name=${encoded_Name}&fcl1=${encoded_color1}&fcl2=${encoded_color2}`;
    }, 300); 
});

/* ດຶງຂໍ້ມູນ ຊື່ ແລະ ຄະແນນສຸງຂອງຜູ້ເລ່ນ */
window.addEventListener('load', () => {
    const topName = localStorage.getItem('topPlayerName') || "None";
    const topScore = localStorage.getItem('topScore') || "0";
    const bestDisplay = document.getElementById('bestScoreDisplay');
    if (bestDisplay) {
        bestDisplay.textContent = `🏆 Best Pilot: ${topName} | Score: ${topScore}`;
    }
});