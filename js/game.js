const Game = (function() {
    let board = [];
    let currentTurn = true;
    let selectedPiece = null;
    let validMoves = [];
    let gameMode = 'pvp';
    let aiDifficulty = 'normal';
    let playerSide = 'red';
    let isGameOver = false;
    let moveHistory = [];
    let undoCount = { red: 3, black: 3 };
    let redTimer = 600;
    let blackTimer = 600;
    let redMoveTimer = 60;
    let blackMoveTimer = 60;
    let timerInterval = null;
    let notationList = [];
    let animationDuration = 300;
    let totalTime = 10;
    let moveTime = 60;

    const CELL_SIZE = 60;
    const PIECE_SIZE = 54;
    const PIECE_OFFSET = (CELL_SIZE - PIECE_SIZE) / 2;

    function isPlayerTurn() {
        if (gameMode === 'pvp') return true;
        if (gameMode === 'watch') return false;
        if (playerSide === 'red') {
            return currentTurn === true;
        } else {
            return currentTurn === false;
        }
    }

    function initGame() {
        board = Rules.cloneBoard(Rules.INITIAL_BOARD);
        currentTurn = true;
        selectedPiece = null;
        validMoves = [];
        isGameOver = false;
        moveHistory = [];
        undoCount = { red: 3, black: 3 };
        
        const settings = Menu.getSettings();
        totalTime = settings.totalTime || 10;
        moveTime = settings.moveTime || 60;
        
        redTimer = totalTime * 60;
        blackTimer = totalTime * 60;
        redMoveTimer = moveTime;
        blackMoveTimer = moveTime;
        
        notationList = [];

        updateAnimationSpeed();
    }

    function updateAnimationSpeed() {
        const settings = Menu.getSettings();
        const speeds = [500, 300, 150];
        animationDuration = speeds[settings.animationSpeed] || 300;
    }

    function startGame(mode, difficulty, side = 'red') {
        gameMode = mode;
        aiDifficulty = difficulty || 'normal';
        playerSide = side;
        initGame();
        renderBoard();
        startTimer();
        updateUI();
        applyBoardStyle();
        
        if (gameMode === 'ai' && playerSide === 'black') {
            setTimeout(makeAIMove, 500);
        }
    }

    function applyBoardStyle() {
        const settings = Menu.getSettings();
        const gameBoard = document.getElementById('game-board');
        gameBoard.className = 'game-board style-' + settings.boardStyle;
    }

    function renderBoard() {
        const gridContainer = document.getElementById('board-grid');
        const piecesContainer = document.getElementById('pieces-container');
        
        gridContainer.innerHTML = '';
        piecesContainer.innerHTML = '';

        for (let r = 0; r < 10; r++) {
            for (let c = 0; c < 9; c++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.style.left = c * CELL_SIZE - CELL_SIZE / 2 + 'px';
                cell.style.top = r * CELL_SIZE - CELL_SIZE / 2 + 'px';
                cell.dataset.row = r;
                cell.dataset.col = c;
                cell.addEventListener('click', () => onCellClick(r, c));
                gridContainer.appendChild(cell);
            }
        }

        for (let r = 0; r < 10; r++) {
            for (let c = 0; c < 9; c++) {
                const piece = board[r][c];
                if (piece) {
                    createPieceElement(piece, r, c, piecesContainer);
                }
            }
        }
    }

    function createPieceElement(piece, row, col, container) {
        const pieceEl = document.createElement('div');
        pieceEl.className = 'piece ' + (Rules.isRed(piece) ? 'red' : 'black');
        pieceEl.textContent = Rules.PIECES[piece];
        pieceEl.style.left = col * CELL_SIZE - PIECE_SIZE / 2 + 'px';
        pieceEl.style.top = row * CELL_SIZE - PIECE_SIZE / 2 + 'px';
        pieceEl.dataset.row = row;
        pieceEl.dataset.col = col;
        pieceEl.dataset.piece = piece;
        pieceEl.addEventListener('click', (e) => {
            e.stopPropagation();
            onPieceClick(row, col);
        });
        container.appendChild(pieceEl);
    }

    function onPieceClick(row, col) {
        if (isGameOver) return;
        
        const clickedPiece = board[row][col];
        if (!clickedPiece) return;

        if (gameMode === 'watch') return;

        const clickedIsRed = Rules.isRed(clickedPiece);
        
        if (gameMode === 'ai' && !isPlayerTurn()) return;

        if (!selectedPiece) {
            if (clickedIsRed === currentTurn) {
                if (gameMode === 'pvp' || (clickedIsRed === (playerSide === 'red'))) {
                    selectPiece(row, col);
                }
            }
            return;
        }

        if (clickedIsRed === currentTurn) {
            if (gameMode === 'pvp' || (clickedIsRed === (playerSide === 'red'))) {
                clearSelection();
                selectPiece(row, col);
            }
            return;
        }

        const isValidMove = validMoves.some(m => m.row === row && m.col === col);
        if (isValidMove) {
            movePiece(selectedPiece.row, selectedPiece.col, row, col);
        } else {
            clearSelection();
        }
    }

    function onCellClick(row, col) {
        if (isGameOver) return;
        if (gameMode === 'watch') return;
        if (gameMode === 'ai' && !isPlayerTurn()) return;

        if (!selectedPiece) return;

        const isValid = validMoves.some(m => m.row === row && m.col === col);
        if (!isValid) {
            clearSelection();
            return;
        }

        movePiece(selectedPiece.row, selectedPiece.col, row, col);
    }

    function selectPiece(row, col) {
        const piece = board[row][col];
        if (!piece) return;

        selectedPiece = { row, col, piece };
        validMoves = Rules.getLegalMoves(board, row, col);

        const pieceEl = document.querySelector(`.piece[data-row="${row}"][data-col="${col}"]`);
        if (pieceEl) {
            pieceEl.classList.add('selected');
        }

        highlightValidMoves();
    }

    function highlightValidMoves() {
        const cells = document.querySelectorAll('.grid-cell');
        cells.forEach(cell => {
            const r = parseInt(cell.dataset.row);
            const c = parseInt(cell.dataset.col);
            const isValid = validMoves.some(m => m.row === r && m.col === c);
            if (isValid) {
                const targetPiece = board[r][c];
                if (targetPiece) {
                    cell.classList.add('capture');
                } else {
                    cell.classList.add('highlight');
                }
            }
        });
    }

    function clearSelection() {
        selectedPiece = null;
        validMoves = [];

        document.querySelectorAll('.piece.selected').forEach(el => {
            el.classList.remove('selected');
        });

        document.querySelectorAll('.grid-cell').forEach(cell => {
            cell.classList.remove('highlight', 'capture');
        });
    }

    function movePiece(fromRow, fromCol, toRow, toCol) {
        const piece = board[fromRow][fromCol];
        const capturedPiece = board[toRow][toCol];

        moveHistory.push({
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol },
            piece: piece,
            captured: capturedPiece,
            boardSnapshot: Rules.cloneBoard(board)
        });

        const notation = Rules.moveNotation(fromRow, fromCol, toRow, toCol, piece, capturedPiece, Rules.isRed(piece));
        notationList.push(notation);
        updateNotationList();

        if (capturedPiece) {
            const capturedEl = document.querySelector(`.piece[data-row="${toRow}"][data-col="${toCol}"]`);
            if (capturedEl) {
                capturedEl.classList.add('captured');
                setTimeout(() => capturedEl.remove(), animationDuration);
            }
            Menu.playSound('capture');
        } else {
            Menu.playSound('move');
        }

        const pieceEl = document.querySelector(`.piece[data-row="${fromRow}"][data-col="${fromCol}"]`);
        if (pieceEl) {
            pieceEl.classList.add('moving');
            pieceEl.style.transition = `all ${animationDuration}ms ease-in-out`;
            pieceEl.style.left = toCol * CELL_SIZE - PIECE_SIZE / 2 + 'px';
            pieceEl.style.top = toRow * CELL_SIZE - PIECE_SIZE / 2 + 'px';
            pieceEl.dataset.row = toRow;
            pieceEl.dataset.col = toCol;

            setTimeout(() => {
                pieceEl.classList.remove('moving');
                pieceEl.style.transition = '';
            }, animationDuration);
        }

        board[toRow][toCol] = piece;
        board[fromRow][fromCol] = null;

        clearSelection();
        currentTurn = !currentTurn;
        resetMoveTimer();
        updateUI();

        checkGameEnd(piece);
    }

    function checkGameEnd(lastPiece) {
        const otherSide = !currentTurn;
        
        if (Rules.isCheckmate(board, otherSide)) {
            isGameOver = true;
            stopTimer();
            Menu.playSound('gameover');
            showGameOver(!otherSide);
            return;
        }

        if (Rules.isStalemate(board, otherSide)) {
            isGameOver = true;
            stopTimer();
            showGameOver(null, true);
            return;
        }

        if (Rules.isInCheck(board, otherSide)) {
            showCheckAlert();
            Menu.playSound('check');
        }

        if (gameMode === 'ai' && !currentTurn && !isGameOver) {
            setTimeout(makeAIMove, animationDuration + 100);
        } else if (gameMode === 'watch' && !isGameOver) {
            setTimeout(makeAIMove, animationDuration + 500);
        }
    }

    function makeAIMove() {
        if (isGameOver) return;

        const move = AI.getBestMove(board, currentTurn, aiDifficulty);
        if (move) {
            movePiece(move.from.row, move.from.col, move.to.row, move.to.col);
        }
    }

    function showCheckAlert() {
        const alert = document.getElementById('check-alert');
        alert.classList.remove('hidden');
        setTimeout(() => {
            alert.classList.add('hidden');
        }, 1500);
    }

    function showGameOver(redWins, isDraw = false) {
        const modal = document.getElementById('game-over-modal');
        const title = document.getElementById('game-over-title');
        const message = document.getElementById('game-over-message');

        if (isDraw) {
            title.textContent = '和棋';
            message.textContent = '双方无子可走，平局！';
        } else {
            title.textContent = '游戏结束';
            message.textContent = redWins ? '红方获胜！' : '黑方获胜！';
        }

        modal.classList.remove('hidden');
    }

    function hideGameOverModal() {
        const modal = document.getElementById('game-over-modal');
        modal.classList.add('hidden');
    }

    function updateUI() {
        const turnText = document.getElementById('turn-text');
        turnText.textContent = currentTurn ? '红方回合' : '黑方回合';

        const redPlayer = document.querySelector('.player.red');
        const blackPlayer = document.querySelector('.player.black');
        redPlayer.classList.toggle('active', currentTurn);
        blackPlayer.classList.toggle('active', !currentTurn);

        const undoBtn = document.getElementById('btn-undo');
        const undoCountEl = document.getElementById('undo-count-red');
        
        if (gameMode === 'watch') {
            undoBtn.disabled = true;
        } else if (gameMode === 'ai') {
            const currentUndo = currentTurn ? undoCount.red : undoCount.black;
            undoBtn.disabled = currentUndo <= 0 || moveHistory.length === 0;
        } else {
            const currentUndo = currentTurn ? undoCount.red : undoCount.black;
            undoBtn.disabled = currentUndo <= 0 || moveHistory.length === 0;
        }
        
        const displayUndo = currentTurn ? undoCount.red : undoCount.black;
        undoCountEl.textContent = displayUndo;
        undoCountEl.classList.toggle('used', displayUndo === 0);

        updatePlayerNames();
    }

    function updatePlayerNames() {
        const redName = document.getElementById('red-player-name');
        const blackName = document.getElementById('black-player-name');

        if (gameMode === 'pvp') {
            redName.textContent = '红方';
            blackName.textContent = '黑方';
        } else if (gameMode === 'ai') {
            if (playerSide === 'red') {
                redName.textContent = '你 (红)';
                blackName.textContent = 'AI (黑)';
            } else {
                redName.textContent = 'AI (红)';
                blackName.textContent = '你 (黑)';
            }
        } else {
            redName.textContent = 'AI (红)';
            blackName.textContent = 'AI (黑)';
        }
    }

    function startTimer() {
        if (timerInterval) clearInterval(timerInterval);
        
        timerInterval = setInterval(() => {
            if (isGameOver) return;
            
            if (currentTurn) {
                redTimer--;
                redMoveTimer--;
                if (redTimer <= 0 || redMoveTimer <= 0) {
                    isGameOver = true;
                    stopTimer();
                    showGameOver(false);
                    return;
                }
            } else {
                blackTimer--;
                blackMoveTimer--;
                if (blackTimer <= 0 || blackMoveTimer <= 0) {
                    isGameOver = true;
                    stopTimer();
                    showGameOver(true);
                    return;
                }
            }
            
            updateTimers();
        }, 1000);
    }
    
    function resetMoveTimer() {
        if (currentTurn) {
            redMoveTimer = moveTime;
        } else {
            blackMoveTimer = moveTime;
        }
    }

    function stopTimer() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
    }

    function updateTimers() {
        const redTimerEl = document.getElementById('red-timer');
        const blackTimerEl = document.getElementById('black-timer');

        redTimerEl.textContent = formatTime(redTimer);
        blackTimerEl.textContent = formatTime(blackTimer);

        redTimerEl.style.color = redTimer < 60 ? '#ff4444' : '#333';
        blackTimerEl.style.color = blackTimer < 60 ? '#ff4444' : '#333';
    }

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    function updateNotationList() {
        const listEl = document.getElementById('notation-list');
        let html = '';
        for (let i = 0; i < notationList.length; i++) {
            const moveNum = Math.floor(i / 2) + 1;
            if (i % 2 === 0) {
                html += `<span>${moveNum}. </span>`;
            }
            html += `<span>${notationList[i]}</span> `;
        }
        listEl.innerHTML = html;
        listEl.scrollTop = listEl.scrollHeight;
    }

    function undoMove() {
        if (moveHistory.length === 0) return;

        let movesToUndo = 1;
        
        if (gameMode === 'ai') {
            if (moveHistory.length >= 2) {
                movesToUndo = 2;
            } else {
                return;
            }
        }

        const currentUndo = currentTurn ? undoCount.red : undoCount.black;
        if (currentUndo <= 0) return;

        if (currentTurn) {
            undoCount.red--;
        } else {
            undoCount.black--;
        }

        for (let i = 0; i < movesToUndo; i++) {
            const lastMove = moveHistory.pop();
            if (!lastMove) break;

            board = lastMove.boardSnapshot;
            notationList.pop();
            currentTurn = !currentTurn;
        }

        renderBoard();
        updateUI();
        updateNotationList();
    }

    function quitGame() {
        stopTimer();
        hideGameOverModal();
        clearSelection();
        Menu.showPage('menu-page');
    }

    function initGameButtons() {
        document.getElementById('btn-undo').addEventListener('click', undoMove);
        
        document.getElementById('btn-restart').addEventListener('click', () => {
            hideGameOverModal();
            startGame(gameMode, aiDifficulty);
        });

        document.getElementById('btn-quit').addEventListener('click', quitGame);

        document.getElementById('btn-play-again').addEventListener('click', () => {
            hideGameOverModal();
            startGame(gameMode, aiDifficulty);
        });

        document.getElementById('btn-back-to-menu').addEventListener('click', quitGame);
    }

    document.addEventListener('DOMContentLoaded', () => {
        initGameButtons();
    });

    return {
        startGame
    };
})();
