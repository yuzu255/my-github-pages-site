// DOM要素が読み込まれてから実行
window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) {
        console.error('Canvas element not found');
        return;
    }
    
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const gameOverElement = document.getElementById('gameOver');

    const PADDLE_HEIGHT = 80;
    const PADDLE_WIDTH = 12;
    const BALL_SIZE = 10;
    const PADDLE_SPEED = 6;
    const BALL_SPEED = 5;
    const WINNING_SCORE = 5;

    let gameState = 'waiting';
    let playerScore = 0;
    let computerScore = 0;
    let particles = [];
    let trails = [];

    const player = {
        x: 30,
        y: canvas.height / 2 - PADDLE_HEIGHT / 2,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT,
        dy: 0
    };

    const computer = {
        x: canvas.width - 42,
        y: canvas.height / 2 - PADDLE_HEIGHT / 2,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT,
        dy: 0
    };

    const ball = {
        x: canvas.width / 2,
        y: canvas.height / 2,
        size: BALL_SIZE,
        dx: BALL_SPEED,
        dy: BALL_SPEED
    };

    const keys = {};

    // キー入力イベントの追加
    window.addEventListener('keydown', (e) => {
        e.preventDefault(); // デフォルト動作を防ぐ
        keys[e.key] = true;
        if (e.key === ' ') {
            if (gameState === 'waiting') {
                gameState = 'playing';
            } else if (gameState === 'playing') {
                gameState = 'paused';
            } else if (gameState === 'paused') {
                gameState = 'playing';
            } else if (gameState === 'gameOver') {
                resetGame();
            }
        }
    });

    window.addEventListener('keyup', (e) => {
        e.preventDefault();
        keys[e.key] = false;
    });

    // キャンバスにフォーカスを設定
    canvas.focus();

    function resetBall() {
        ball.x = canvas.width / 2;
        ball.y = canvas.height / 2;
        ball.dx = (Math.random() > 0.5 ? 1 : -1) * BALL_SPEED;
        ball.dy = (Math.random() - 0.5) * BALL_SPEED * 2;
    }

    function resetGame() {
        playerScore = 0;
        computerScore = 0;
        gameState = 'waiting';
        gameOverElement.style.display = 'none';
        resetBall();
        updateScore();
    }

    function updatePlayer() {
        if (keys['w'] || keys['W'] || keys['ArrowUp']) {
            player.y = Math.max(0, player.y - PADDLE_SPEED);
        }
        if (keys['s'] || keys['S'] || keys['ArrowDown']) {
            player.y = Math.min(canvas.height - PADDLE_HEIGHT, player.y + PADDLE_SPEED);
        }
    }

    function updateComputer() {
        const computerCenter = computer.y + PADDLE_HEIGHT / 2;
        const ballCenter = ball.y;
        
        if (computerCenter < ballCenter - 20) {
            computer.y = Math.min(canvas.height - PADDLE_HEIGHT, computer.y + PADDLE_SPEED * 0.8);
        } else if (computerCenter > ballCenter + 20) {
            computer.y = Math.max(0, computer.y - PADDLE_SPEED * 0.8);
        }
    }

    function updateBall() {
        ball.x += ball.dx;
        ball.y += ball.dy;

        addTrail(ball.x, ball.y);

        if (ball.y <= 0 || ball.y >= canvas.height - BALL_SIZE) {
            ball.dy = -ball.dy;
            createParticles(ball.x + ball.size / 2, ball.y <= 0 ? 0 : canvas.height, '#ffff00', 5);
        }

        if (ball.x <= player.x + PADDLE_WIDTH && 
            ball.x >= player.x &&
            ball.y + BALL_SIZE >= player.y && 
            ball.y <= player.y + PADDLE_HEIGHT) {
            ball.dx = Math.abs(ball.dx) * 1.05;
            const relativeIntersectY = (player.y + PADDLE_HEIGHT / 2) - ball.y;
            const normalizedIntersectY = relativeIntersectY / (PADDLE_HEIGHT / 2);
            ball.dy = -normalizedIntersectY * BALL_SPEED;
            createParticles(player.x + PADDLE_WIDTH, ball.y + ball.size / 2, '#00ff00', 15);
        }

        if (ball.x + BALL_SIZE >= computer.x && 
            ball.x + BALL_SIZE <= computer.x + PADDLE_WIDTH &&
            ball.y + BALL_SIZE >= computer.y && 
            ball.y <= computer.y + PADDLE_HEIGHT) {
            ball.dx = -Math.abs(ball.dx) * 1.05;
            const relativeIntersectY = (computer.y + PADDLE_HEIGHT / 2) - ball.y;
            const normalizedIntersectY = relativeIntersectY / (PADDLE_HEIGHT / 2);
            ball.dy = -normalizedIntersectY * BALL_SPEED;
            createParticles(computer.x, ball.y + ball.size / 2, '#ff00ff', 15);
        }

        if (ball.x < 0) {
            computerScore++;
            updateScore();
            createParticles(0, ball.y, '#ff0000', 30);
            checkGameOver();
            resetBall();
        }

        if (ball.x > canvas.width) {
            playerScore++;
            updateScore();
            createParticles(canvas.width, ball.y, '#00ffff', 30);
            checkGameOver();
            resetBall();
        }
    }

    class Particle {
        constructor(x, y, dx, dy, color) {
            this.x = x;
            this.y = y;
            this.dx = dx;
            this.dy = dy;
            this.color = color;
            this.life = 1;
            this.decay = 0.02;
        }

        update() {
            this.x += this.dx;
            this.y += this.dy;
            this.life -= this.decay;
            this.dx *= 0.98;
            this.dy *= 0.98;
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = this.life;
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.fillRect(this.x, this.y, 3, 3);
            ctx.restore();
        }
    }

    function createParticles(x, y, color, count = 10) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = 2 + Math.random() * 3;
            particles.push(new Particle(
                x,
                y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                color
            ));
        }
    }

    function updateParticles() {
        particles = particles.filter(p => p.life > 0);
        particles.forEach(p => {
            p.update();
        });
    }

    function drawParticles() {
        particles.forEach(p => p.draw());
    }

    function addTrail(x, y) {
        trails.push({
            x: x,
            y: y,
            life: 1
        });
        if (trails.length > 20) {
            trails.shift();
        }
    }

    function drawTrails() {
        trails.forEach((trail, index) => {
            trail.life -= 0.05;
            ctx.save();
            ctx.globalAlpha = trail.life * (index / trails.length);
            ctx.fillStyle = '#00ffff';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#00ffff';
            ctx.beginPath();
            ctx.arc(trail.x + ball.size / 2, trail.y + ball.size / 2, ball.size / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
        trails = trails.filter(t => t.life > 0);
    }

    function updateScore() {
        const scoreNumbers = scoreElement.querySelectorAll('.score-number');
        scoreNumbers[0].textContent = playerScore;
        scoreNumbers[1].textContent = computerScore;
    }

    function checkGameOver() {
        if (playerScore >= WINNING_SCORE) {
            gameState = 'gameOver';
            gameOverElement.textContent = 'You Win! Press SPACE to play again';
            gameOverElement.style.display = 'block';
        } else if (computerScore >= WINNING_SCORE) {
            gameState = 'gameOver';
            gameOverElement.textContent = 'Computer Wins! Press SPACE to play again';
            gameOverElement.style.display = 'block';
        }
    }

    function draw() {
        ctx.fillStyle = 'rgba(10, 10, 10, 0.2)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < canvas.height; i += 20) {
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 10]);
            ctx.beginPath();
            ctx.moveTo(canvas.width / 2, i);
            ctx.lineTo(canvas.width / 2, i + 10);
            ctx.stroke();
            ctx.restore();
        }

        drawTrails();
        drawParticles();

        ctx.save();
        const gradient1 = ctx.createLinearGradient(player.x, player.y, player.x + player.width, player.y + player.height);
        gradient1.addColorStop(0, '#00ff00');
        gradient1.addColorStop(1, '#00aa00');
        ctx.fillStyle = gradient1;
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#00ff00';
        ctx.fillRect(player.x, player.y, player.width, player.height);
        ctx.restore();

        ctx.save();
        const gradient2 = ctx.createLinearGradient(computer.x, computer.y, computer.x + computer.width, computer.y + computer.height);
        gradient2.addColorStop(0, '#ff00ff');
        gradient2.addColorStop(1, '#aa00aa');
        ctx.fillStyle = gradient2;
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff00ff';
        ctx.fillRect(computer.x, computer.y, computer.width, computer.height);
        ctx.restore();

        ctx.save();
        ctx.fillStyle = '#00ffff';
        ctx.shadowBlur = 25;
        ctx.shadowColor = '#00ffff';
        ctx.beginPath();
        ctx.arc(ball.x + ball.size / 2, ball.y + ball.size / 2, ball.size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (gameState === 'waiting') {
            ctx.save();
            ctx.font = 'bold 28px Orbitron';
            ctx.fillStyle = '#fff';
            ctx.textAlign = 'center';
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#00ffff';
            ctx.fillText('Press SPACE to Start', canvas.width / 2, canvas.height / 2);
            ctx.restore();
        }

        if (gameState === 'paused') {
            ctx.save();
            ctx.font = 'bold 36px Orbitron';
            ctx.fillStyle = '#fff';
            ctx.textAlign = 'center';
            ctx.shadowBlur = 30;
            ctx.shadowColor = '#ff00ff';
            ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
            ctx.restore();
        }
    }

    function gameLoop() {
        if (gameState === 'playing') {
            updatePlayer();
            updateComputer();
            updateBall();
            updateParticles();
        }
        draw();
        requestAnimationFrame(gameLoop);
    }

    // ゲームループ開始
    gameLoop();
});