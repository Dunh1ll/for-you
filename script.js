const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const bgMusic = document.getElementById('bgMusic');
const scoreDisplay = document.getElementById('score');

// Game variables
const gridSize = 20;
let snake = [{ x: 200, y: 200 }];
let direction = { x: 0, y: 0 };
let food = { x: 0, y: 0 };
let score = 0;
let gameRunning = true;
let gameStarted = false;
let valentineTriggered = false;

// Touch variables for swipe
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

// Load background image
const bgImage = new Image();
bgImage.src = 'TULIPS.jpg'; // Your background image

// Generate random food position
function randomFood() {
    food.x = Math.floor(Math.random() * (canvas.width / gridSize)) * gridSize;
    food.y = Math.floor(Math.random() * (canvas.height / gridSize)) * gridSize;
}
randomFood();

// Modals
const valentineModal = document.getElementById('valentineModal');
const noModal = document.getElementById('noModal');
const yesModal = document.getElementById('yesModal');

// Event listeners for keyboard
document.addEventListener('keydown', (e) => {
    if (!gameStarted) gameStarted = true;
    if (e.key === 'ArrowUp' && direction.y === 0) direction = { x: 0, y: -gridSize };
    if (e.key === 'ArrowDown' && direction.y === 0) direction = { x: 0, y: gridSize };
    if (e.key === 'ArrowLeft' && direction.x === 0) direction = { x: -gridSize, y: 0 };
    if (e.key === 'ArrowRight' && direction.x === 0) direction = { x: gridSize, y: 0 };
});
document.getElementById('reset').addEventListener('click', resetGame);

// Touch event listeners for swipe
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
}, false);

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
}, false);

function handleSwipe() {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    const minSwipeDistance = 50;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (Math.abs(deltaX) > minSwipeDistance) {
            if (!gameStarted) gameStarted = true;
            if (deltaX > 0 && direction.x === 0) direction = { x: gridSize, y: 0 };
            else if (deltaX < 0 && direction.x === 0) direction = { x: -gridSize, y: 0 };
        }
    } else {
        if (Math.abs(deltaY) > minSwipeDistance) {
            if (!gameStarted) gameStarted = true;
            if (deltaY > 0 && direction.y === 0) direction = { x: 0, y: gridSize };
            else if (deltaY < 0 && direction.y === 0) direction = { x: 0, y: -gridSize };
        }
    }
}

document.getElementById('yesBtn').addEventListener('click', () => {
    valentineModal.style.display = 'none';
    yesModal.style.display = 'flex';
    // Play music only when "Yes" is clicked
    bgMusic.play().catch(() => {});
});
document.getElementById('noBtn').addEventListener('click', () => {
    valentineModal.style.display = 'none';
    noModal.style.display = 'flex';
});
document.getElementById('tryAgainBtn').addEventListener('click', () => {
    noModal.style.display = 'none';
    valentineModal.style.display = 'flex';
});
document.getElementById('closeBtn').addEventListener('click', () => {
    yesModal.style.display = 'none';
});

// No initial music play

function draw() {
    // Draw background image (if loaded)
    if (bgImage.complete) {
        ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
    } else {
        // Fallback: Navy to baby blue gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#001f3f');
        gradient.addColorStop(1, '#87CEEB');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Draw snake (navy blue)
    ctx.fillStyle = '#001f3f'; // Navy blue
    snake.forEach(segment => {
        ctx.fillRect(segment.x, segment.y, gridSize, gridSize);
    });

    // Draw food (small baby blue heart)
    ctx.fillStyle = '#104a61ff'; // Baby blue
    const heartX = food.x + gridSize / 2;
    const heartY = food.y + gridSize / 2;
    ctx.beginPath();
    ctx.arc(heartX - 3, heartY - 3, 3, 0, Math.PI * 2); // Left circle
    ctx.arc(heartX + 3, heartY - 3, 3, 0, Math.PI * 2); // Right circle
    ctx.fillRect(heartX - 6, heartY - 3, 12, 9); // Bottom rectangle
    ctx.fill();
}

function update() {
    if (!gameRunning || !gameStarted) return;

    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    // Check wall collision
    if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) {
        gameOver();
        return;
    }

    // Check self collision
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreDisplay.textContent = `Score: ${score}`;
        randomFood();
        if (score === 10 && !valentineTriggered) {
            valentineTriggered = true;
            gameRunning = false;
            valentineModal.style.display = 'flex';
            // No music play here anymore
        }
    } else {
        snake.pop();
    }
}

function gameOver() {
    gameRunning = false;
    alert('Game Over! Click Reset to play again.');
}

function resetGame() {
    snake = [{ x: 200, y: 200 }];
    direction = { x: 0, y: 0 };
    score = 0;
    valentineTriggered = false;
    gameStarted = false;
    scoreDisplay.textContent = `Score: ${score}`;
    randomFood();
    gameRunning = true;
    valentineModal.style.display = 'none';
    noModal.style.display = 'none';
    yesModal.style.display = 'none';
    // Stop music on reset
    bgMusic.pause();
    bgMusic.currentTime = 0;
}

// Game loop
function gameLoop() {
    update();
    draw();
    setTimeout(gameLoop, 150);
}
gameLoop();