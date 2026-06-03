// 英语消消乐 - 游戏逻辑
class EnglishMatch3Game {
    constructor() {
        this.boardSize = 6;
        this.board = [];
        this.score = 0;
        this.level = 1;
        this.timeLeft = 60;
        this.targetScore = 100;
        this.selectedCell = null;
        this.isPlaying = false;
        this.timerInterval = null;
        
        // 英语单词库（英文-中文对）
        this.wordPairs = [
            { english: 'apple', chinese: '苹果' },
            { english: 'banana', chinese: '香蕉' },
            { english: 'cat', chinese: '猫' },
            { english: 'dog', chinese: '狗' },
            { english: 'elephant', chinese: '大象' },
            { english: 'flower', chinese: '花' },
            { english: 'house', chinese: '房子' },
            { english: 'water', chinese: '水' },
            { english: 'book', chinese: '书' },
            { english: 'school', chinese: '学校' },
            { english: 'teacher', chinese: '老师' },
            { english: 'student', chinese: '学生' },
            { english: 'happy', chinese: '快乐' },
            { english: 'family', chinese: '家庭' },
            { english: 'friend', chinese: '朋友' },
            { english: 'food', chinese: '食物' },
            { english: 'music', chinese: '音乐' },
            { english: 'color', chinese: '颜色' }
        ];
        
        this.init();
    }
    
    init() {
        this.bindElements();
        this.bindEvents();
        this.updateDisplay();
    }
    
    bindElements() {
        this.boardElement = document.getElementById('game-board');
        this.scoreElement = document.getElementById('score');
        this.levelElement = document.getElementById('level');
        this.timerElement = document.getElementById('timer');
        this.currentWordElement = document.getElementById('current-word');
        this.wordMeaningElement = document.getElementById('word-meaning');
        this.startBtn = document.getElementById('start-btn');
        this.hintBtn = document.getElementById('hint-btn');
        this.shuffleBtn = document.getElementById('shuffle-btn');
        this.restartBtn = document.getElementById('restart-btn');
        this.modal = document.getElementById('game-over-modal');
        this.modalTitle = document.getElementById('modal-title');
        this.modalMessage = document.getElementById('modal-message');
    }
    
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.hintBtn.addEventListener('click', () => this.showHint());
        this.shuffleBtn.addEventListener('click', () => this.shuffleBoard());
        this.restartBtn.addEventListener('click', () => this.restartGame());
    }
    
    startGame() {
        this.score = 0;
        this.level = 1;
        this.timeLeft = 60;
        this.targetScore = 100;
        this.isPlaying = true;
        this.selectedCell = null;
        
        this.startBtn.disabled = true;
        this.hintBtn.disabled = false;
        this.shuffleBtn.disabled = false;
        
        this.initializeBoard();
        this.renderBoard();
        this.startTimer();
        this.updateDisplay();
        
        this.modal.classList.remove('active');
    }
    
    initializeBoard() {
        this.board = [];
        const cells = this.boardSize * this.boardSize;
        
        // 创建单词对并打乱
        let words = [];
        for (let i = 0; i < cells / 2; i++) {
            const pair = this.wordPairs[i % this.wordPairs.length];
            words.push(pair.english, pair.chinese);
        }
        
        // 打乱数组
        words = this.shuffle(words);
        
        // 填充棋盘
        for (let i = 0; i < this.boardSize; i++) {
            this.board[i] = [];
            for (let j = 0; j < this.boardSize; j++) {
                const index = i * this.boardSize + j;
                this.board[i][j] = {
                    word: words[index],
                    matched: false,
                    row: i,
                    col: j
                };
            }
        }
    }
    
    shuffle(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }
    
    renderBoard() {
        this.boardElement.innerHTML = '';
        
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.textContent = this.board[i][j].word;
                cell.dataset.row = i;
                cell.dataset.col = j;
                
                if (this.board[i][j].matched) {
                    cell.classList.add('matched');
                }
                
                if (this.selectedCell && 
                    this.selectedCell.row === i && 
                    this.selectedCell.col === j) {
                    cell.classList.add('selected');
                }
                
                cell.addEventListener('click', () => this.handleCellClick(i, j));
                this.boardElement.appendChild(cell);
            }
        }
    }
    
    handleCellClick(row, col) {
        if (!this.isPlaying || this.board[row][col].matched) {
            return;
        }
        
        const cell = this.board[row][col];
        
        if (!this.selectedCell) {
            // 第一次选择
            this.selectedCell = cell;
            this.showWordInfo(cell.word);
        } else if (this.selectedCell === cell) {
            // 取消选择
            this.selectedCell = null;
            this.clearWordInfo();
        } else {
            // 第二次选择 - 检查是否可以交换
            if (this.isAdjacent(this.selectedCell, cell)) {
                this.swapCells(this.selectedCell, cell);
            } else {
                // 选择新的格子
                this.selectedCell = cell;
                this.showWordInfo(cell.word);
            }
        }
        
        this.renderBoard();
    }
    
    isAdjacent(cell1, cell2) {
        const rowDiff = Math.abs(cell1.row - cell2.row);
        const colDiff = Math.abs(cell1.col - cell2.col);
        return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
    }
    
    swapCells(cell1, cell2) {
        // 交换单词
        const tempWord = cell1.word;
        cell1.word = cell2.word;
        cell2.word = tempWord;
        
        // 检查是否匹配
        if (this.checkMatch(cell1, cell2)) {
            // 匹配成功
            this.handleMatch(cell1, cell2);
        } else {
            // 不匹配，交换回来
            const tempWord2 = cell1.word;
            cell1.word = cell2.word;
            cell2.word = tempWord2;
        }
        
        this.selectedCell = null;
        this.clearWordInfo();
    }
    
    checkMatch(cell1, cell2) {
        // 检查是否是英文-中文对
        const word1 = cell1.word;
        const word2 = cell2.word;
        
        // 找到对应的单词对
        for (const pair of this.wordPairs) {
            if ((word1 === pair.english && word2 === pair.chinese) ||
                (word1 === pair.chinese && word2 === pair.english)) {
                return true;
            }
        }
        
        return false;
    }
    
    handleMatch(cell1, cell2) {
        // 标记为已匹配
        cell1.matched = true;
        cell2.matched = true;
        
        // 增加分数
        this.score += 20;
        
        // 检查是否升级
        if (this.score >= this.targetScore) {
            this.levelUp();
        }
        
        this.updateDisplay();
        this.renderBoard();
        
        // 检查游戏是否完成
        this.checkGameComplete();
    }
    
    showWordInfo(word) {
        const pair = this.wordPairs.find(p => p.english === word || p.chinese === word);
        
        if (pair) {
            if (pair.english === word) {
                this.currentWordElement.textContent = pair.english;
                this.wordMeaningElement.textContent = '意思: ' + pair.chinese;
            } else {
                this.currentWordElement.textContent = pair.chinese;
                this.wordMeaningElement.textContent = '英文: ' + pair.english;
            }
        }
    }
    
    clearWordInfo() {
        this.currentWordElement.textContent = '-';
        this.wordMeaningElement.textContent = '-';
    }
    
    levelUp() {
        this.level++;
        this.targetScore += 100;
        this.timeLeft += 30; // 每关增加30秒
        
        // 重新初始化棋盘
        this.initializeBoard();
        this.renderBoard();
        
        alert('恭喜升级！当前关卡: ' + this.level);
    }
    
    checkGameComplete() {
        const allMatched = this.board.every(row => 
            row.every(cell => cell.matched)
        );
        
        if (allMatched) {
            this.levelUp();
        }
    }
    
    showHint() {
        // 查找可匹配的相邻格子
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                const cell = this.board[i][j];
                if (cell.matched) continue;
                
                // 检查相邻的格子
                const neighbors = this.getNeighbors(i, j);
                for (const neighbor of neighbors) {
                    if (neighbor.matched) continue;
                    
                    if (this.checkMatch(cell, neighbor)) {
                        this.highlightHint(cell, neighbor);
                        return;
                    }
                }
            }
        }
        
        alert('没有找到可匹配的对！试试重排按钮。');
    }
    
    getNeighbors(row, col) {
        const neighbors = [];
        if (row > 0) neighbors.push(this.board[row - 1][col]);
        if (row < this.boardSize - 1) neighbors.push(this.board[row + 1][col]);
        if (col > 0) neighbors.push(this.board[row][col - 1]);
        if (col < this.boardSize - 1) neighbors.push(this.board[row][col + 1]);
        return neighbors;
    }
    
    highlightHint(cell1, cell2) {
        // 高亮提示的格子
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            
            if ((row === cell1.row && col === cell1.col) ||
                (row === cell2.row && col === cell2.col)) {
                cell.style.boxShadow = '0 0 20px #10b981';
                setTimeout(() => {
                    cell.style.boxShadow = '';
                }, 2000);
            }
        });
    }
    
    shuffleBoard() {
        // 重新打乱棋盘
        const words = [];
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                words.push(this.board[i][j].word);
            }
        }
        
        const shuffled = this.shuffle(words);
        
        let index = 0;
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                this.board[i][j].word = shuffled[index++];
                this.board[i][j].matched = false;
            }
        }
        
        this.renderBoard();
    }
    
    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            this.timerElement.textContent = this.timeLeft;
            
            if (this.timeLeft <= 0) {
                this.gameOver(false);
            }
        }, 1000);
    }
    
    gameOver(won) {
        this.isPlaying = false;
        clearInterval(this.timerInterval);
        
        this.startBtn.disabled = false;
        this.hintBtn.disabled = true;
        this.shuffleBtn.disabled = true;
        
        if (won) {
            this.modalTitle.textContent = '恭喜！';
            this.modalMessage.textContent = '你完成了所有关卡！最终得分: ' + this.score;
        } else {
            this.modalTitle.textContent = '时间到！';
            this.modalMessage.textContent = '游戏结束！你的得分: ' + this.score + '，关卡: ' + this.level;
        }
        
        this.modal.classList.add('active');
    }
    
    restartGame() {
        this.modal.classList.remove('active');
        this.startGame();
    }
    
    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.levelElement.textContent = this.level;
        this.timerElement.textContent = this.timeLeft;
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new EnglishMatch3Game();
});
