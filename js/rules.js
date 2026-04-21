const Rules = (function() {
    const PIECES = {
        'K': '帅', 'k': '将',
        'A': '仕', 'a': '士',
        'B': '相', 'b': '象',
        'N': '马', 'n': '马',
        'R': '车', 'r': '车',
        'C': '炮', 'c': '炮',
        'P': '兵', 'p': '卒'
    };

    const INITIAL_BOARD = [
        ['r', 'n', 'b', 'a', 'k', 'a', 'b', 'n', 'r'],
        [null, null, null, null, null, null, null, null, null],
        [null, 'c', null, null, null, null, null, 'c', null],
        ['p', null, 'p', null, 'p', null, 'p', null, 'p'],
        [null, null, null, null, null, null, null, null, null],
        [null, null, null, null, null, null, null, null, null],
        ['P', null, 'P', null, 'P', null, 'P', null, 'P'],
        [null, 'C', null, null, null, null, null, 'C', null],
        [null, null, null, null, null, null, null, null, null],
        ['R', 'N', 'B', 'A', 'K', 'A', 'B', 'N', 'R']
    ];

    function isRed(piece) {
        return piece && piece === piece.toUpperCase();
    }

    function isBlack(piece) {
        return piece && piece === piece.toLowerCase();
    }

    function isSameSide(p1, p2) {
        if (!p1 || !p2) return false;
        return isRed(p1) === isRed(p2);
    }

    function isValidPos(row, col) {
        return row >= 0 && row < 10 && col >= 0 && col < 9;
    }

    function getKingPos(board, isRedSide) {
        const king = isRedSide ? 'K' : 'k';
        for (let r = 0; r < 10; r++) {
            for (let c = 0; c < 9; c++) {
                if (board[r][c] === king) {
                    return { row: r, col: c };
                }
            }
        }
        return null;
    }

    function cloneBoard(board) {
        return board.map(row => [...row]);
    }

    function isValidMove(board, fromRow, fromCol, toRow, toCol) {
        const piece = board[fromRow][fromCol];
        if (!piece) return false;

        const target = board[toRow][toCol];
        if (isSameSide(piece, target)) return false;

        const type = piece.toLowerCase();
        const isRedPiece = isRed(piece);

        switch (type) {
            case 'k':
                return isValidKingMove(board, fromRow, fromCol, toRow, toCol, isRedPiece);
            case 'a':
                return isValidAdvisorMove(fromRow, fromCol, toRow, toCol, isRedPiece);
            case 'b':
                return isValidBishopMove(board, fromRow, fromCol, toRow, toCol, isRedPiece);
            case 'n':
                return isValidHorseMove(board, fromRow, fromCol, toRow, toCol);
            case 'r':
                return isValidRookMove(board, fromRow, fromCol, toRow, toCol);
            case 'c':
                return isValidCannonMove(board, fromRow, fromCol, toRow, toCol);
            case 'p':
                return isValidPawnMove(fromRow, fromCol, toRow, toCol, isRedPiece);
            default:
                return false;
        }
    }

    function isValidKingMove(board, fromRow, fromCol, toRow, toCol, isRedPiece) {
        if (isRedPiece) {
            if (toRow < 7 || toRow > 9 || toCol < 3 || toCol > 5) return false;
        } else {
            if (toRow < 0 || toRow > 2 || toCol < 3 || toCol > 5) return false;
        }

        const rowDiff = Math.abs(toRow - fromRow);
        const colDiff = Math.abs(toCol - fromCol);

        if ((rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1)) {
            return true;
        }

        if (rowDiff > 1 && colDiff === 0) {
            const king = isRedPiece ? 'k' : 'K';
            if (board[toRow][toCol] === king) {
                const minRow = Math.min(fromRow, toRow);
                const maxRow = Math.max(fromRow, toRow);
                for (let r = minRow + 1; r < maxRow; r++) {
                    if (board[r][toCol]) return false;
                }
                return true;
            }
        }

        return false;
    }

    function isValidAdvisorMove(fromRow, fromCol, toRow, toCol, isRedPiece) {
        if (isRedPiece) {
            if (toRow < 7 || toRow > 9 || toCol < 3 || toCol > 5) return false;
        } else {
            if (toRow < 0 || toRow > 2 || toCol < 3 || toCol > 5) return false;
        }

        const rowDiff = Math.abs(toRow - fromRow);
        const colDiff = Math.abs(toCol - fromCol);

        return rowDiff === 1 && colDiff === 1;
    }

    function isValidBishopMove(board, fromRow, fromCol, toRow, toCol, isRedPiece) {
        if (isRedPiece) {
            if (toRow < 5 || toRow > 9) return false;
        } else {
            if (toRow < 0 || toRow > 4) return false;
        }

        const rowDiff = toRow - fromRow;
        const colDiff = toCol - fromCol;

        if (Math.abs(rowDiff) !== 2 || Math.abs(colDiff) !== 2) return false;

        const eyeRow = fromRow + rowDiff / 2;
        const eyeCol = fromCol + colDiff / 2;

        if (board[eyeRow][eyeCol]) return false;

        return true;
    }

    function isValidHorseMove(board, fromRow, fromCol, toRow, toCol) {
        const rowDiff = toRow - fromRow;
        const colDiff = toCol - fromCol;

        if (Math.abs(rowDiff) === 2 && Math.abs(colDiff) === 1) {
            const legRow = fromRow + rowDiff / 2;
            if (board[legRow][fromCol]) return false;
            return true;
        }

        if (Math.abs(rowDiff) === 1 && Math.abs(colDiff) === 2) {
            const legCol = fromCol + colDiff / 2;
            if (board[fromRow][legCol]) return false;
            return true;
        }

        return false;
    }

    function isValidRookMove(board, fromRow, fromCol, toRow, toCol) {
        if (fromRow !== toRow && fromCol !== toCol) return false;

        if (fromRow === toRow) {
            const minCol = Math.min(fromCol, toCol);
            const maxCol = Math.max(fromCol, toCol);
            for (let c = minCol + 1; c < maxCol; c++) {
                if (board[fromRow][c]) return false;
            }
        } else {
            const minRow = Math.min(fromRow, toRow);
            const maxRow = Math.max(fromRow, toRow);
            for (let r = minRow + 1; r < maxRow; r++) {
                if (board[r][fromCol]) return false;
            }
        }

        return true;
    }

    function isValidCannonMove(board, fromRow, fromCol, toRow, toCol) {
        if (fromRow !== toRow && fromCol !== toCol) return false;

        let pieceCount = 0;

        if (fromRow === toRow) {
            const minCol = Math.min(fromCol, toCol);
            const maxCol = Math.max(fromCol, toCol);
            for (let c = minCol + 1; c < maxCol; c++) {
                if (board[fromRow][c]) pieceCount++;
            }
        } else {
            const minRow = Math.min(fromRow, toRow);
            const maxRow = Math.max(fromRow, toRow);
            for (let r = minRow + 1; r < maxRow; r++) {
                if (board[r][fromCol]) pieceCount++;
            }
        }

        const target = board[toRow][toCol];
        if (!target) {
            return pieceCount === 0;
        } else {
            return pieceCount === 1;
        }
    }

    function isValidPawnMove(fromRow, fromCol, toRow, toCol, isRedPiece) {
        const rowDiff = toRow - fromRow;
        const colDiff = Math.abs(toCol - fromCol);

        if (colDiff > 1 || Math.abs(rowDiff) > 1) return false;

        if (isRedPiece) {
            if (rowDiff > 0) return false;
        } else {
            if (rowDiff < 0) return false;
        }

        if (colDiff === 1 && Math.abs(rowDiff) === 1) return false;

        if (colDiff === 1) {
            if (isRedPiece) {
                if (fromRow > 4) return false;
            } else {
                if (fromRow < 5) return false;
            }
        }

        return true;
    }

    function isInCheck(board, isRedSide) {
        const kingPos = getKingPos(board, isRedSide);
        if (!kingPos) return true;

        for (let r = 0; r < 10; r++) {
            for (let c = 0; c < 9; c++) {
                const piece = board[r][c];
                if (piece && isRed(piece) !== isRedSide) {
                    if (isValidMove(board, r, c, kingPos.row, kingPos.col)) {
                        return true;
                    }
                }
            }
        }

        return false;
    }

    function isCheckmate(board, isRedSide) {
        if (!isInCheck(board, isRedSide)) return false;

        for (let r = 0; r < 10; r++) {
            for (let c = 0; c < 9; c++) {
                const piece = board[r][c];
                if (piece && isRed(piece) === isRedSide) {
                    const moves = getValidMoves(board, r, c);
                    for (const move of moves) {
                        const newBoard = cloneBoard(board);
                        newBoard[move.row][move.col] = newBoard[r][c];
                        newBoard[r][c] = null;
                        if (!isInCheck(newBoard, isRedSide)) {
                            return false;
                        }
                    }
                }
            }
        }

        return true;
    }

    function isStalemate(board, isRedSide) {
        if (isInCheck(board, isRedSide)) return false;

        for (let r = 0; r < 10; r++) {
            for (let c = 0; c < 9; c++) {
                const piece = board[r][c];
                if (piece && isRed(piece) === isRedSide) {
                    const moves = getValidMoves(board, r, c);
                    for (const move of moves) {
                        const newBoard = cloneBoard(board);
                        newBoard[move.row][move.col] = newBoard[r][c];
                        newBoard[r][c] = null;
                        if (!isInCheck(newBoard, isRedSide)) {
                            return false;
                        }
                    }
                }
            }
        }

        return true;
    }

    function getValidMoves(board, row, col) {
        const moves = [];
        const piece = board[row][col];
        if (!piece) return moves;

        for (let r = 0; r < 10; r++) {
            for (let c = 0; c < 9; c++) {
                if (isValidMove(board, row, col, r, c)) {
                    moves.push({ row: r, col: c });
                }
            }
        }

        return moves;
    }

    function getLegalMoves(board, row, col) {
        const piece = board[row][col];
        if (!piece) return [];

        const isRedPiece = isRed(piece);
        const validMoves = getValidMoves(board, row, col);
        const legalMoves = [];

        for (const move of validMoves) {
            const newBoard = cloneBoard(board);
            newBoard[move.row][move.col] = newBoard[row][col];
            newBoard[row][col] = null;
            if (!isInCheck(newBoard, isRedPiece)) {
                legalMoves.push(move);
            }
        }

        return legalMoves;
    }

    function getAllLegalMoves(board, isRedSide) {
        const moves = [];
        for (let r = 0; r < 10; r++) {
            for (let c = 0; c < 9; c++) {
                const piece = board[r][c];
                if (piece && isRed(piece) === isRedSide) {
                    const legalMoves = getLegalMoves(board, r, c);
                    for (const move of legalMoves) {
                        moves.push({
                            from: { row: r, col: c },
                            to: move,
                            piece: piece
                        });
                    }
                }
            }
        }
        return moves;
    }

    function moveNotation(fromRow, fromCol, toRow, toCol, piece, capturedPiece, isRedSide) {
        const colNamesRed = ['九', '八', '七', '六', '五', '四', '三', '二', '一'];
        const colNamesBlack = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
        const colNames = isRedSide ? colNamesRed : colNamesBlack;
        
        const numNames = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
        
        const pieceName = PIECES[piece];
        const fromColName = colNames[fromCol];
        
        let direction = '';
        let distance = '';
        
        if (fromRow === toRow) {
            direction = '平';
            distance = colNames[toCol];
        } else {
            direction = isRedSide ? (toRow < fromRow ? '进' : '退') : (toRow > fromRow ? '进' : '退');
            const dist = Math.abs(toRow - fromRow);
            distance = numNames[dist - 1];
        }
        
        return `${pieceName}${fromColName}${direction}${distance}`;
    }

    return {
        INITIAL_BOARD,
        PIECES,
        isRed,
        isBlack,
        isValidPos,
        cloneBoard,
        isValidMove,
        getLegalMoves,
        getAllLegalMoves,
        isInCheck,
        isCheckmate,
        isStalemate,
        getKingPos,
        moveNotation
    };
})();
