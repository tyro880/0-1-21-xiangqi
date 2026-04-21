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

    function getRandomMove(board, isRedTurn) {
        const moves = Rules.getAllLegalMoves(board, isRedTurn);
        if (moves.length === 0) return null;
        return moves[Math.floor(Math.random() * moves.length)];
    }

    function getSmartRandomMove(board, isRedTurn, difficulty) {
        const moves = Rules.getAllLegalMoves(board, isRedTurn);
        if (moves.length === 0) return null;

        const captureMoves = [];
        const checkMoves = [];
        const goodMoves = [];

        for (const move of moves) {
            const targetPiece = board[move.to.row][move.to.col];
            if (targetPiece) {
                captureMoves.push(move);
            }

            const newBoard = Rules.cloneBoard(board);
            newBoard[move.to.row][move.to.col] = newBoard[move.from.row][move.from.col];
            newBoard[move.from.row][move.from.col] = null;
            
            if (Rules.isInCheck(newBoard, !isRedTurn)) {
                checkMoves.push(move);
            }
        }

        if (difficulty === 'easy') {
            if (Math.random() < 0.3 && captureMoves.length > 0) {
                return captureMoves[Math.floor(Math.random() * captureMoves.length)];
            }
            return getRandomMove(board, isRedTurn);
        }

        if (difficulty === 'normal') {
            if (checkMoves.length > 0 && Math.random() < 0.7) {
                return checkMoves[Math.floor(Math.random() * checkMoves.length)];
            }
            if (captureMoves.length > 0 && Math.random() < 0.6) {
                return captureMoves[Math.floor(Math.random() * captureMoves.length)];
            }
            return getRandomMove(board, isRedTurn);
        }

        if (difficulty === 'hard') {
            if (checkMoves.length > 0) {
                return checkMoves[Math.floor(Math.random() * checkMoves.length)];
            }
            
            if (captureMoves.length > 0) {
                let bestCapture = captureMoves[0];
                let bestValue = 0;
                for (const move of captureMoves) {
                    const target = board[move.to.row][move.to.col];
                    const value = Math.abs(PIECE_VALUES[target] || 0);
                    if (value > bestValue) {
                        bestValue = value;
                        bestCapture = move;
                    }
                }
                if (bestValue > 0) {
                    return bestCapture;
                }
            }

            const centerMoves = moves.filter(m => {
                return m.to.col >= 2 && m.to.col <= 6 && m.to.row >= 2 && m.to.row <= 7;
            });
            
            if (centerMoves.length > 0 && Math.random() < 0.7) {
                return centerMoves[Math.floor(Math.random() * centerMoves.length)];
            }

            return getRandomMove(board, isRedTurn);
        }

        return getRandomMove(board, isRedTurn);
    }

    function getBestMove(board, isRedTurn, difficulty) {
        return getSmartRandomMove(board, isRedTurn, difficulty);
    }

    return {
        getBestMove
    };
})();
