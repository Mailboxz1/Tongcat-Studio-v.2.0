const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

const coinAudioEl = document.getElementById("coinSound");
const winAudioEl = document.getElementById("winSound");
const loseAudioEl = document.getElementById("loseSound");

const WIN_SCORE = 100;
const INITIAL_TIME = 30;

let gameState = "START";
let score = 0;
let timeLeft = INITIAL_TIME;
let timer = null;

let coinFlashTimer = null;
let floatingTexts = [];

const player = {
    x: 100,
    y: 100,    
    width: 70,    
    height: 20,    
    speed: 15, 
    baseColor: "green",
    color: "green"
};

const coins = [
    { x: 300, y: 80, width: 25, height: 25, color: "blue"},
    { x: 500, y: 200, width: 25, height: 25, color: "lime"}, 
    { x: 200, y: 300, width: 25, height: 25, color: "yellow"},
];

const hazard = { x: 400, y: 120, width: 50, height: 50, color: "red"}

function playSoundEffect(type) {
    const elMap = {
        coin: coinAudioEl,
        win: winAudioEl,
        lose: loseAudioEl
    };

    const audioEl = elMap[type];
    if (audioEl && audioEl.getAttribute("src")) {
        audioEl.currentTime = 0;
        audioEl.play().catch((err) => {
            console.log("Audio belum bisa diputar:", type, err);
        });
    }
}

function syncButtons() {
    if (gameState === "START") {
        startBtn.style.display = "inline-block";
        restartBtn.style.display = "none";
    } else if (gameState === "PLAYING") {
        startBtn.style.display = "none";
        restartBtn.style.display = "none";
    } else {
        startBtn.style.display = "none";
        restartBtn.style.display = "inline-block";
    }
}

function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
        if (gameState !== "PLAYING") {
            clearInterval(timer);
            syncButtons();
            return;
        }

        timeLeft--;
        console.log("Time left:", timeLeft);

        if (score >= WIN_SCORE) {
            gameState = "WIN";
            clearInterval(timer);
            playSoundEffect("win");
            console.log("YOU WIN! Final Score:", score);
            syncButtons();
            draw();
            return;
        }

        if (timeLeft <= 0) {
            timeLeft = 0;
            gameState = "GAME_OVER";
            clearInterval(timer);
            playSoundEffect("lose");
            console.log("GAME OVER | Final Score:", score);
            syncButtons();
            draw();
            return;
        }

        draw();
    }, 1000);
}

function triggerCoinPolish(coin) {
    player.color = "gold";
    clearTimeout(coinFlashTimer);
    coinFlashTimer = setTimeout(() => {
        player.color = player.baseColor;
        draw();
    }, 150);

    floatingTexts.push({
        text: "+10",
        x: coin.x + coin.width / 2,
        y: coin.y,
        alpha: 1
    });
}

function isColliding(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x && 
           a.y < b.y + b.height && 
           a.y + a.height > b.y;
}

function movecoin(coin){
    coin.x = Math.random() * (canvas.width - coin.width);
    coin.y = Math.random() * (canvas.height - coin.height);
}

function update() {
    if (gameState !== "PLAYING") return;

    coins.forEach(function (coin) {
        if (isColliding(player, coin)) {
            score += 10;
            console.log("Score:", score);
            playSoundEffect("coin");
            triggerCoinPolish(coin);
            movecoin(coin);
        }
    });

    floatingTexts.forEach((ft) => {
        ft.y -= 10;
        ft.alpha -= 0.25;
    });
    floatingTexts = floatingTexts.filter((ft) => ft.alpha > 0);

    if (score >= WIN_SCORE) {
        gameState = "WIN";
        clearInterval(timer);
        playSoundEffect("win");
        console.log("YOU WIN! Final Score:", score);
    } else if (timeLeft <= 0) {
        timeLeft = 0;
        gameState = "GAME_OVER";
        clearInterval(timer);
        playSoundEffect("lose");
        console.log("GAME OVER | Final Score:", score);
    }

    syncButtons();
}

function drawStartScreen() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = "#60a5fa";
    ctx.font = "bold 46px Arial";
    ctx.fillText("CATCH THE COIN", canvas.width / 2, 165);

    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Gunakan tombol panah (Arrow Keys) untuk menggerakan player.", canvas.width / 2, 225);
    ctx.fillText("Capai Score " + WIN_SCORE + " sebelum waktu (" + INITIAL_TIME + "s) habis!", canvas.width / 2, 260);

    ctx.fillStyle = "#f87171";
    ctx.font = "18px Arial";
    ctx.fillText("Hindari kotak merah (Hazard)!", canvas.width / 2, 298);

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 20px Arial";
    ctx.fillText("Klik 'Start Game' untuk mulai bermain", canvas.width / 2, 355);
    ctx.textAlign = "left";
}

function drawGame() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    coins.forEach(function (coin) {
        ctx.fillStyle = coin.color;
        ctx.beginPath();
        ctx.arc(coin.x + coin.width / 2, coin.y + coin.height / 2, coin.width / 2, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.fillStyle = hazard.color;
    ctx.fillRect(hazard.x, hazard.y, hazard.width, hazard.height);

    if (isColliding(player, hazard)) {
        ctx.fillStyle = "#f87171";
        ctx.font = "bold 24px Arial";
        ctx.fillText("Bahaya!", 10, 65);
    }

    floatingTexts.forEach((ft) => {
        ctx.fillStyle = `rgba(253, 224, 71, ${Math.max(0, ft.alpha)})`;
        ctx.font = "bold 20px Arial";
        ctx.fillText(ft.text, ft.x, ft.y);
    });

    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Score: " + score + " / " + WIN_SCORE, 10, 30);
    ctx.fillText("Time: " + timeLeft + "s", 695, 30);
}

function drawEndScreen() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = gameState === "WIN" ? "#4ade80" : "#f87171";
    ctx.font = "bold 46px Arial";
    ctx.fillText(gameState === "WIN" ? "YOU WIN!" : "GAME OVER", canvas.width / 2, 205);

    ctx.fillStyle = "white";
    ctx.font = "24px Arial";
    ctx.fillText("Final Score: " + score, canvas.width / 2, 255);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "18px Arial";
    ctx.fillText(
        gameState === "WIN"
            ? "VICTORY!"
            : "Noob",
        canvas.width / 2,
        295
    );
    ctx.textAlign = "left";
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameState === "START") {
        drawGame();
        drawStartScreen();
    } else if (gameState === "PLAYING") {
        drawGame();
    } else if (gameState === "WIN" || gameState === "GAME_OVER") {
        drawGame();
        drawEndScreen();
    }
}

function resetPositionsAndStats() {
    score = 0;
    timeLeft = INITIAL_TIME;
    player.x = 100;
    player.y = 100;
    player.color = player.baseColor;
    floatingTexts = [];

    coins[0].x = 300; coins[0].y = 80;
    coins[1].x = 500; coins[1].y = 200;
    coins[2].x = 200; coins[2].y = 300;
}

function startGame() {
    resetPositionsAndStats();
    gameState = "PLAYING";
    syncButtons();
    startTimer();
    draw();
}

function restartGame() {
    startGame();
}

document.addEventListener("keydown", function(event) {
    if (gameState !== "PLAYING")
        return;

    const arrowKeys = ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"];
    if (arrowKeys.includes(event.key)) {
        event.preventDefault();
    }

    if (event.key === "ArrowRight") player.x += player.speed;
    if (event.key === "ArrowLeft") player.x -= player.speed;
    if (event.key === "ArrowUp")    player.y -= player.speed;
    if (event.key === "ArrowDown")  player.y += player.speed;
   
    player.x = Math.max(0, Math.min(player.x, canvas.width - player.width));
    player.y = Math.max(0, Math.min(player.y, canvas.height - player.height));
    
    update();
    draw();
});

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", restartGame);

syncButtons();
draw();