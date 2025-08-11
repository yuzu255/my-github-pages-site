const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const gameOverDisplay = document.getElementById('gameOver');

// Game variables
let playerScore = 0;
let computerScore = 0;
let ballX, ballY, ballSpeedX, ballSpeedY;
let playerY, computerY;
let isPaused = false;
let gameRunning = false;
const paddleHeight = 80;
const paddleWidth = 10;
const ballSize = 10;
const paddleSpeed = 5;
const maxScore = 5;

// Input handling
const keys = {};
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});
document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

function initGame() {
    ballX = canvas.width / 2;
    ballY = canvas.height / 2;
    ballSpeedX = 5 * (Math.random() > 0.5 ? 1 : -1);
    ballSpeedY = 3 * (Math.random() > 0.5 ? 1 : -1);
    playerY = canvas.height / 2 - paddleHeight / 2;
    computerY = canvas.height / 2 - paddleHeight / 2;
    gameRunning = true;
    isPaused = false;
    gameOverDisplay.style.display = 'none';
}

function startGame() {
    playerScore = 0;
    computerScore = 0;
    updateScore();
    initGame();
    if (!gameRunning) {
        gameLoop();
    }
}

function togglePause() {
    if (gameRunning) {
        isPaused = !isPaused;
    }
}

function updateScore() {
    scoreDisplay.textContent = `Player: ${playerScore} | Computer: ${computerScore}`;
}

function resetBall() {
    ballX = canvas.width / 2;
    ballY = canvas.height / 2;
    ballSpeedX = 5 * (Math.random() > 0.5 ? 1 : -1);
    ballSpeedY = 3 * (Math.random() > 0.5 ? 1 : -1);
}

function checkGameOver() {
    if (playerScore >= maxScore || computerScore >= maxScore) {
        gameRunning = false;
        const winner = playerScore >= maxScore ? 'Player' : 'Computer';
        gameOverDisplay.textContent = `Game Over! ${winner} wins!`;
        gameOverDisplay.style.display = 'block';
        return true;
    }
    return false;
}

function update() {
    if (!gameRunning || isPaused) return;
    
    // Player movement
    if (keys['w'] || keys['W'] || keys['ArrowUp']) {
        playerY = Math.max(0, playerY - paddleSpeed);
    }
    if (keys['s'] || keys['S'] || keys['ArrowDown']) {
        playerY = Math.min(canvas.height - paddleHeight, playerY + paddleSpeed);
    }
    
    // Simple AI for computer
    const computerCenter = computerY + paddleHeight / 2;
    if (computerCenter < ballY - 20) {
        computerY = Math.min(canvas.height - paddleHeight, computerY + paddleSpeed * 0.85);
    } else if (computerCenter > ballY + 20) {
        computerY = Math.max(0, computerY - paddleSpeed * 0.85);
    }
    
    // Ball movement
    ballX += ballSpeedX;
    ballY += ballSpeedY;
    
    // Ball collision with top and bottom walls
    if (ballY <= ballSize || ballY >= canvas.height - ballSize) {
        ballSpeedY = -ballSpeedY;
    }
    
    // Ball collision with paddles
    // Player paddle
    if (ballX <= 30 + ballSize && 
        ballY >= playerY && 
        ballY <= playerY + paddleHeight &&
        ballSpeedX < 0) {
        ballSpeedX = -ballSpeedX * 1.05; // Slight speed increase
        const relativeIntersectY = (playerY + paddleHeight/2) - ballY;
        ballSpeedY = -relativeIntersectY * 0.2;
    }
    
    // Computer paddle
    if (ballX >= canvas.width - 30 - ballSize && 
        ballY >= computerY && 
        ballY <= computerY + paddleHeight &&
        ballSpeedX > 0) {
        ballSpeedX = -ballSpeedX * 1.05;
        const relativeIntersectY = (computerY + paddleHeight/2) - ballY;
        ballSpeedY = -relativeIntersectY * 0.2;
    }
    
    // Scoring
    if (ballX < 0) {
        computerScore++;
        updateScore();
        if (!checkGameOver()) {
            resetBall();
        }
    } else if (ballX > canvas.width) {
        playerScore++;
        updateScore();
        if (!checkGameOver()) {
            resetBall();
        }
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#0a4d0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw center line
    ctx.strokeStyle = '#ffffff';
    ctx.setLineDash([5, 15]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Draw paddles
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(20, playerY, paddleWidth, paddleHeight);
    ctx.fillRect(canvas.width - 30, computerY, paddleWidth, paddleHeight);
    
    // Draw ball
    ctx.beginPath();
    ctx.arc(ballX, ballY, ballSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw pause indicator
    if (isPaused && gameRunning) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ffffff';
        ctx.font = '48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
    }
}

function gameLoop() {
    update();
    draw();
    if (gameRunning) {
        requestAnimationFrame(gameLoop);
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    initGame();
    draw();
});

// Make functions available globally for HTML onclick handlers
window.startGame = startGame;
window.togglePause = togglePause;