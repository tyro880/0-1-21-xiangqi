const AI = (function() {
    const PIECE_VALUES = {
        'K': 10000, 'k': -10000,
        'A': 20, 'a': -20,
        'B': 20, 'b': -20,
        'N': 40, 'n': -40,
        'R': 90, 'r': -90,
        'C': 45, 'c': -45,
        'P': 10, 'p': -10
    };

    const POSITION_BONUS = {
        'P': [
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [3, 3, 3, 3, 3, 3, 3, 3, 3],
            [8, 8, 8, 8, 8, 8, 8, 8, 8],
            [8, 8, 8, 8, 8, 8, 8, 8, 8],
            [0, 0, 0, 0, 0, 0, 0, 0, 0]
        ],
        'p': [
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [-8, -8, -8, -8, -8, -8, -8, -8, -8],
            [-8, -8, -8, -8, -8, -8, -8, -8, -8],
            [-3, -3, -3, -3, -3, -3, -3, -3, -3],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0]
        ],
        'C': [
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0]
        ],
        'N': [
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0]
        ],
        'R': [
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0]
        ],
        'A': [
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 2, 0, 2, 0, 0, 0]
        ],
        'a': [
            [0, 0, 0, -2, 0, -2, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0]
        ],
        'B': [
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [2, 0, 0, 0, 2, 0, 0, 0, 2]
        ],
        'b': [
            [-2, 0, 0, 0, -2, 0, 0, 0, -2],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0]
        ],
        'K': [
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 1, 1, 1, 0, 0, 0],
            [0, 0, 0, 1, 2, 1, 0, 0, 0]
        ],
        'k': [
            [0, 0, 0, -1, -2, -1, 0, 0, 0],
            [0, 0, 0, -1, -1, -1, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0, 0, 0, 0]
        ]
    };

    function evaluateBoard(board) {
        let score = 0;
        
        for (let r = 0; r < 10; r++) {
            for (let c = 0; c < 9; c++) {
                const piece = board[r][c];
                if (piece) {
                    score += PIECE_VALUES[piece] || 0;
                    const posBonus = POSITION_BONUS[piece];
                    if (posBonus && posBonus[r]) {
                        score += posBonus[r][c] || 0;
                    }
                }
            }
        }
        
        if (Rules.isInCheck(board, true)) {
            score -= 50;
        }
        if (Rules.isInCheck(board, false)) {
            score += 50;
        }
        
        return score;
    }

    function minimax(board, depth, alpha, beta, isMaximizing, isRedTurn) {
        if (depth === 0) {
            return { score: evaluateBoard(board) };
        }

        const moves = Rules.getAllLegalMoves(board, isRedTurn);
        
        if (moves.length === 0) {
            if (Rules.isInCheck(board, isRedTurn)) {
                return { score: isMaximizing ? -100000 + (10 - depth) : 100000 - (10 - depth) };
            }
            return { score: 0 };
        }

        let bestMove = null;

        if (isMaximizing) {
            let maxScore = -Infinity;
            for (const move of moves) {
                const newBoard = Rules.cloneBoard(board);
                newBoard[move.to.row][move.to.col] = newBoard[move.from.row][move.from.col];
                newBoard[move.from.row][move.from.col] = null;
                
                const result = minimax(newBoard, depth - 1, alpha, beta, false, !isRedTurn);
                const score = result.score;
                
                if (score > maxScore) {
                    maxScore = score;
                    bestMove = move;
                }
                
                alpha = Math.max(alpha, score);
                if (beta <= alpha) {
                    break;
                }
            }
            return { score: maxScore, move: bestMove };
        } else {
            let minScore = Infinity;
            for (const move of moves) {
                const newBoard = Rules.cloneBoard(board);
                newBoard[move.to.row][move.to.col] = newBoard[move.from.row][move.from.col];
                newBoard[move.from.row][move.from.col] = null;
                
                const result = minimax(newBoard, depth - 1, alpha, beta, true, !isRedTurn);
                const score = result.score;
                
                if (score < minScore) {
                    minScore = score;
                    bestMove = move;
                }
                
                beta = Math.min(beta, score);
                if (beta <= alpha) {
                    break;
                }
            }
            return { score: minScore, move: bestMove };
        }
    }

    function getRandomMove(board, isRedTurn) {
        const moves = Rules.getAllLegalMoves(board, isRedTurn);
        if (moves.length === 0) return null;
        
        const checkMoves = moves.filter(m => {
            const newBoard = Rules.cloneBoard(board);
            newBoard[m.to.row][m.to.col] = newBoard[m.from.row][m.from.col];
            newBoard[m.from.row][m.from.col] = null;
            return Rules.isInCheck(newBoard, !isRedTurn);
        });
        
        if (checkMoves.length > 0 && Math.random() > 0.5) {
            return checkMoves[Math.floor(Math.random() * checkMoves.length)];
        }
        
        return moves[Math.floor(Math.random() * moves.length)];
    }

    function getEasyMove(board, isRedTurn) {
        return getRandomMove(board, isRedTurn);
    }

    function getNormalMove(board, isRedTurn) {
        if (Math.random() < 0.3) {
            return getRandomMove(board, isRedTurn);
        }
        
        const result = minimax(board, 2, -Infinity, Infinity, isRedTurn, isRedTurn);
        if (result.move) {
            return result.move;
        }
        
        return getRandomMove(board, isRedTurn);
    }

    function getHardMove(board, isRedTurn) {
        const result = minimax(board, 4, -Infinity, Infinity, isRedTurn, isRedTurn);
        if (result.move) {
            return result.move;
        }
        
        return getRandomMove(board, isRedTurn);
    }

    function getBestMove(board, isRedTurn, difficulty) {
        switch (difficulty) {
            case 'easy':
                return getEasyMove(board, isRedTurn);
            case 'normal':
                return getNormalMove(board, isRedTurn);
            case 'hard':
                return getHardMove(board, isRedTurn);
            default:
                return getEasyMove(board, isRedTurn);
        }
    }

    return {
        getBestMove,
        evaluateBoard
    };
})();
