document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('high-score');
    const speedSlider = document.getElementById('speed-slider');
    const speedValue = document.getElementById('speed-value');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const restartBtn = document.getElementById('restart-btn');
    
    // 加载图片资源
    const snakeHeadImg = new Image();
    snakeHeadImg.src = 'snake-head.svg';
    
    const snakeBodyImg = new Image();
    snakeBodyImg.src = 'snake-body.svg';
    
    const foodImg = new Image();
    foodImg.src = 'food.svg';
    
    // 游戏参数
    const gridSize = 20; // 网格大小
    const speedLevels = {
        1: 200, // 慢
        2: 150,
        3: 100, // 中
        4: 70,
        5: 50   // 快
    };
    
    // 游戏状态
    let snake = [];
    let food = {};
    let direction = 'right';
    let nextDirection = 'right';
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0; // 从本地存储获取最高分
    let gameInterval;
    let gameRunning = false;
    let currentSpeed = 3; // 默认速度级别
    
    // 初始化显示最高分
    highScoreElement.textContent = highScore;
    
    // 初始化游戏
    function initGame() {
        // 初始化蛇
        snake = [
            {x: 200, y: 200},
            {x: 180, y: 200},
            {x: 160, y: 200},
            {x: 140, y: 200},
            {x: 120, y: 200}
        ];
        
        // 初始化方向
        direction = 'right';
        nextDirection = 'right';
        
        // 初始化分数
        score = 0;
        scoreElement.textContent = score;
        
        // 确保显示最高分
        highScoreElement.textContent = highScore;
        
        // 生成食物
        generateFood();
        
        // 绘制游戏
        draw();
    }
    
    // 生成食物
    function generateFood() {
        // 随机生成食物位置，确保不在蛇身上
        let newFood;
        do {
            newFood = {
                x: Math.floor(Math.random() * (canvas.width / gridSize)) * gridSize,
                y: Math.floor(Math.random() * (canvas.height / gridSize)) * gridSize
            };
        } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
        
        food = newFood;
    }
    
    // 绘制游戏
    function draw() {
        // 清空画布
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制食物
        ctx.drawImage(foodImg, food.x, food.y, gridSize, gridSize);
        
        // 绘制蛇
        snake.forEach((segment, index) => {
            if (index === 0) {
                // 绘制蛇头并根据方向旋转
                ctx.save();
                ctx.translate(segment.x + gridSize / 2, segment.y + gridSize / 2);
                
                // 根据方向旋转
                switch(direction) {
                    case 'up':
                        ctx.rotate(-Math.PI / 2);
                        break;
                    case 'down':
                        ctx.rotate(Math.PI / 2);
                        break;
                    case 'left':
                        ctx.rotate(Math.PI);
                        break;
                    case 'right':
                        // 默认方向，不需要旋转
                        break;
                }
                
                ctx.drawImage(snakeHeadImg, -gridSize / 2, -gridSize / 2, gridSize, gridSize);
                ctx.restore();
            } else {
                // 绘制蛇身
                ctx.drawImage(snakeBodyImg, segment.x, segment.y, gridSize, gridSize);
            }
        });
    }
    
    // 移动蛇
    function moveSnake() {
        // 更新方向
        direction = nextDirection;
        
        // 根据方向计算新的蛇头位置
        const head = {x: snake[0].x, y: snake[0].y};
        
        switch(direction) {
            case 'up':
                head.y -= gridSize;
                break;
            case 'down':
                head.y += gridSize;
                break;
            case 'left':
                head.x -= gridSize;
                break;
            case 'right':
                head.x += gridSize;
                break;
        }
        
        // 检查是否撞墙
        if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) {
            gameOver();
            return;
        }
        
        // 检查是否撞到自己
        if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            gameOver();
            return;
        }
        
        // 将新的头部添加到蛇身前面
        snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === food.x && head.y === food.y) {
            // 增加分数
            score += 10;
            scoreElement.textContent = score;
            
            // 检查是否超过最高分
            if (score > highScore) {
                highScore = score;
                localStorage.setItem('snakeHighScore', highScore);
                highScoreElement.textContent = highScore;
            }
            
            // 生成新的食物
            generateFood();
        } else {
            // 如果没有吃到食物，移除蛇尾
            snake.pop();
        }
        
        // 重新绘制游戏
        draw();
    }
    
    // 游戏结束
    function gameOver() {
        clearInterval(gameInterval);
        gameRunning = false;
        pauseBtn.textContent = '暂停';
        
        // 更新最高分
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('snakeHighScore', highScore);
            highScoreElement.textContent = highScore;
            alert(`新纪录！你的得分是: ${score}`);
        } else {
            alert(`游戏结束！你的得分是: ${score}`);
        }
    }
    
    // 开始游戏
    function startGame() {
        if (!gameRunning) {
            // 如果游戏没有运行，开始游戏
            gameRunning = true;
            
            // 设置游戏循环
            gameInterval = setInterval(moveSnake, speedLevels[currentSpeed]);
        }
    }
    
    // 暂停/继续游戏
    function pauseGame() {
        if (gameRunning) {
            // 如果游戏正在运行，暂停游戏
            clearInterval(gameInterval);
            gameRunning = false;
            pauseBtn.textContent = '继续';
        } else {
            // 如果游戏已暂停，继续游戏
            gameRunning = true;
            pauseBtn.textContent = '暂停';
            
            // 设置游戏循环
            gameInterval = setInterval(moveSnake, speedLevels[currentSpeed]);
        }
    }
    
    // 重新开始游戏
    function restartGame() {
        clearInterval(gameInterval);
        gameRunning = false;
        initGame();
        
        // 重置按钮文本
        pauseBtn.textContent = '暂停';
    }
    
    // 更新速度
    function updateSpeed(level) {
        // 更新速度值显示
        speedValue.textContent = level;
        speedSlider.value = level;
        
        currentSpeed = level;
        
        // 如果游戏正在运行，更新游戏速度
        if (gameRunning) {
            clearInterval(gameInterval);
            gameInterval = setInterval(moveSnake, speedLevels[currentSpeed]);
        }
    }
    
    // 添加事件监听
    // 键盘控制
    document.addEventListener('keydown', (e) => {
        // 防止方向键滚动页面
        if([37, 38, 39, 40].indexOf(e.keyCode) > -1) {
            e.preventDefault();
        }
        
        // 根据按键设置方向
        switch(e.keyCode) {
            case 37: // 左
                if (direction !== 'right') nextDirection = 'left';
                break;
            case 38: // 上
                if (direction !== 'down') nextDirection = 'up';
                break;
            case 39: // 右
                if (direction !== 'left') nextDirection = 'right';
                break;
            case 40: // 下
                if (direction !== 'up') nextDirection = 'down';
                break;
        }
    });
    
    // 按钮控制
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', pauseGame);
    restartBtn.addEventListener('click', restartGame);
    
    // 速度滑块控制
    speedSlider.addEventListener('input', () => {
        const level = parseInt(speedSlider.value);
        updateSpeed(level);
    });
    
    // 初始化游戏
    initGame();
});