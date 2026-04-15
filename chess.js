// Chess Game Logic

class ChessGame {
    constructor(playerColor = 'white') {
        this.playerColor = playerColor;
        this.board = this.initializeBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.validMoves = [];
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.enPassantTarget = null;
        this.castlingRights = {
            white: { kingSide: true, queenSide: true },
            black: { kingSide: true, queenSide: true }
        };
        this.lastMove = null;
        this.kingPositions = { white: { row: 7, col: 4 }, black: { row: 0, col: 4 } };
        this.setupBoard(playerColor);
    }

    initializeBoard() {
        return Array(8).fill(null).map(() => Array(8).fill(null));
    }

    setupBoard(playerColor) {
        // Piece symbols
        // WHITE pieces (hollow): ♔♕♖♗♘♙
        // BLACK pieces (filled): ♚♛♜♝♞♟
        
        const pieces = {
            white: {
                back: ['♖', '♘', '♗', '♕', '♔', '♗', '♘', '♖'],
                pawn: '♙'
            },
            black: {
                back: ['♜', '♞', '♝', '♛', '♚', '♝', '♞', '♜'],
                pawn: '♟'
            }
        };

        // Determine which color goes where based on player choice
        let topColor, bottomColor, topPieces, bottomPieces;
        
        if (playerColor === 'white') {
            // Player chose white: hollow pieces at bottom, filled at top
            bottomColor = 'white';
            topColor = 'black';
            bottomPieces = pieces.white;
            topPieces = pieces.black;
        } else {
            // Player chose black: filled pieces at bottom, hollow at top
            bottomColor = 'black';
            topColor = 'white';
            bottomPieces = pieces.black;
            topPieces = pieces.white;
        }

        // Setup TOP pieces (opponent/AI)
        for (let col = 0; col < 8; col++) {
            this.board[0][col] = { type: this.getPieceType(col), color: topColor, symbol: topPieces.back[col] };
            this.board[1][col] = { type: 'pawn', color: topColor, symbol: topPieces.pawn };
        }

        // Setup BOTTOM pieces (player - YOU)
        for (let col = 0; col < 8; col++) {
            this.board[6][col] = { type: 'pawn', color: bottomColor, symbol: bottomPieces.pawn };
            this.board[7][col] = { type: this.getPieceType(col), color: bottomColor, symbol: bottomPieces.back[col] };
        }

        // Update king positions based on actual board setup
        this.kingPositions = {
            white: playerColor === 'white' ? { row: 7, col: 4 } : { row: 0, col: 4 },
            black: playerColor === 'black' ? { row: 7, col: 4 } : { row: 0, col: 4 }
        };
    }

    getPieceType(col) {
        const types = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
        return types[col];
    }

    getPiece(row, col) {
        if (row < 0 || row > 7 || col < 0 || col > 7) return null;
        return this.board[row][col];
    }

    movePiece(fromRow, fromCol, toRow, toCol, isAIMove = false) {
        const piece = this.getPiece(fromRow, fromCol);
        if (!piece) return false;

        // CRITICAL: Validate that the piece belongs to the current player
        if (piece.color !== this.currentPlayer) {
            console.error(`Cannot move ${piece.color} piece when it's ${this.currentPlayer}'s turn!`);
            return false;
        }

        const targetPiece = this.getPiece(toRow, toCol);
        
        // Store move for history
        const move = {
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol },
            piece: piece,
            captured: targetPiece,
            castling: null,
            enPassant: false,
            promotion: null
        };

        // Handle captures
        if (targetPiece) {
            this.capturedPieces[targetPiece.color].push(targetPiece.symbol);
            move.captured = targetPiece;
        }

        // Handle en passant
        if (piece.type === 'pawn' && this.enPassantTarget &&
            toRow === this.enPassantTarget.row && toCol === this.enPassantTarget.col) {
            const capturedPawnRow = this.currentPlayer === 'white' ? toRow + 1 : toRow - 1;
            const capturedPawn = this.board[capturedPawnRow][toCol];
            this.capturedPieces[capturedPawn.color].push(capturedPawn.symbol);
            this.board[capturedPawnRow][toCol] = null;
            move.enPassant = true;
            move.captured = capturedPawn;
        }

        // Handle castling
        if (piece.type === 'king' && Math.abs(toCol - fromCol) === 2) {
            const rookCol = toCol > fromCol ? 7 : 0;
            const newRookCol = toCol > fromCol ? toCol - 1 : toCol + 1;
            this.board[toRow][newRookCol] = this.board[fromRow][rookCol];
            this.board[fromRow][rookCol] = null;
            move.castling = toCol > fromCol ? 'kingside' : 'queenside';
        }

        // Move the piece
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;

        // Update king position
        if (piece.type === 'king') {
            this.kingPositions[piece.color] = { row: toRow, col: toCol };
        }

        // Update castling rights
        if (piece.type === 'king') {
            this.castlingRights[piece.color].kingSide = false;
            this.castlingRights[piece.color].queenSide = false;
        }
        if (piece.type === 'rook') {
            if (fromCol === 0) this.castlingRights[piece.color].queenSide = false;
            if (fromCol === 7) this.castlingRights[piece.color].kingSide = false;
        }

        // Set en passant target
        this.enPassantTarget = null;
        if (piece.type === 'pawn' && Math.abs(toRow - fromRow) === 2) {
            this.enPassantTarget = {
                row: (fromRow + toRow) / 2,
                col: toCol
            };
        }

        // Handle pawn promotion
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            if (!isAIMove) {
                move.promotion = 'pending';
                this.moveHistory.push(move);
                this.lastMove = { from: { row: fromRow, col: fromCol }, to: { row: toRow, col: toCol } };
                return 'promotion';
            } else {
                // AI auto-promotes to queen
                this.promotePawn(toRow, toCol, 'queen');
                move.promotion = 'queen';
            }
        }

        this.moveHistory.push(move);
        this.lastMove = { from: { row: fromRow, col: fromCol }, to: { row: toRow, col: toCol } };
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';

        return true;
    }

    promotePawn(row, col, pieceType) {
        const piece = this.board[row][col];
        if (!piece || piece.type !== 'pawn') return false;

        // WHITE pieces (hollow) - PLAYER
        // BLACK pieces (filled) - AI
        const symbols = {
            white: { queen: '♕', rook: '♖', bishop: '♗', knight: '♘' },
            black: { queen: '♛', rook: '♜', bishop: '♝', knight: '♞' }
        };

        piece.type = pieceType;
        piece.symbol = symbols[piece.color][pieceType];

        // Update last move in history
        if (this.moveHistory.length > 0) {
            this.moveHistory[this.moveHistory.length - 1].promotion = pieceType;
        }

        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        return true;
    }

    getValidMoves(row, col) {
        const piece = this.getPiece(row, col);
        if (!piece || piece.color !== this.currentPlayer) return [];

        let moves = [];
        
        switch (piece.type) {
            case 'pawn':
                moves = this.getPawnMoves(row, col);
                break;
            case 'rook':
                moves = this.getRookMoves(row, col);
                break;
            case 'knight':
                moves = this.getKnightMoves(row, col);
                break;
            case 'bishop':
                moves = this.getBishopMoves(row, col);
                break;
            case 'queen':
                moves = this.getQueenMoves(row, col);
                break;
            case 'king':
                moves = this.getKingMoves(row, col);
                break;
        }

        // Filter out moves that would put own king in check
        return moves.filter(move => {
            return !this.wouldBeInCheck(row, col, move.row, move.col);
        });
    }

    getPawnMoves(row, col) {
        const moves = [];
        const piece = this.board[row][col];
        const direction = piece.color === 'white' ? -1 : 1;
        const startRow = piece.color === 'white' ? 6 : 1;

        // Forward move
        if (!this.getPiece(row + direction, col)) {
            moves.push({ row: row + direction, col: col });
            
            // Double move from start
            if (row === startRow && !this.getPiece(row + 2 * direction, col)) {
                moves.push({ row: row + 2 * direction, col: col });
            }
        }

        // Captures
        [-1, 1].forEach(colOffset => {
            const targetPiece = this.getPiece(row + direction, col + colOffset);
            if (targetPiece && targetPiece.color !== piece.color) {
                moves.push({ row: row + direction, col: col + colOffset });
            }

            // En passant
            if (this.enPassantTarget &&
                row + direction === this.enPassantTarget.row &&
                col + colOffset === this.enPassantTarget.col) {
                moves.push({ row: row + direction, col: col + colOffset });
            }
        });

        return moves;
    }

    getRookMoves(row, col) {
        return this.getLinearMoves(row, col, [
            { dr: 0, dc: 1 }, { dr: 0, dc: -1 },
            { dr: 1, dc: 0 }, { dr: -1, dc: 0 }
        ]);
    }

    getBishopMoves(row, col) {
        return this.getLinearMoves(row, col, [
            { dr: 1, dc: 1 }, { dr: 1, dc: -1 },
            { dr: -1, dc: 1 }, { dr: -1, dc: -1 }
        ]);
    }

    getQueenMoves(row, col) {
        return [
            ...this.getRookMoves(row, col),
            ...this.getBishopMoves(row, col)
        ];
    }

    getKnightMoves(row, col) {
        const moves = [];
        const piece = this.board[row][col];
        const offsets = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];

        offsets.forEach(([dr, dc]) => {
            const newRow = row + dr;
            const newCol = col + dc;
            const targetPiece = this.getPiece(newRow, newCol);
            
            if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                if (!targetPiece || targetPiece.color !== piece.color) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        });

        return moves;
    }

    getKingMoves(row, col) {
        const moves = [];
        const piece = this.board[row][col];

        // Normal king moves
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                
                const newRow = row + dr;
                const newCol = col + dc;
                const targetPiece = this.getPiece(newRow, newCol);
                
                if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                    if (!targetPiece || targetPiece.color !== piece.color) {
                        moves.push({ row: newRow, col: newCol });
                    }
                }
            }
        }

        // Castling
        if (this.castlingRights[piece.color].kingSide && this.canCastle(row, col, true)) {
            moves.push({ row: row, col: col + 2 });
        }
        if (this.castlingRights[piece.color].queenSide && this.canCastle(row, col, false)) {
            moves.push({ row: row, col: col - 2 });
        }

        return moves;
    }

    getLinearMoves(row, col, directions) {
        const moves = [];
        const piece = this.board[row][col];

        directions.forEach(({ dr, dc }) => {
            let newRow = row + dr;
            let newCol = col + dc;

            while (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                const targetPiece = this.getPiece(newRow, newCol);
                
                if (!targetPiece) {
                    moves.push({ row: newRow, col: newCol });
                } else {
                    if (targetPiece.color !== piece.color) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break;
                }
                
                newRow += dr;
                newCol += dc;
            }
        });

        return moves;
    }

    canCastle(row, col, kingSide) {
        const rookCol = kingSide ? 7 : 0;
        const direction = kingSide ? 1 : -1;

        // Check if squares between king and rook are empty
        for (let c = col + direction; c !== rookCol; c += direction) {
            if (this.board[row][c]) return false;
        }

        // Check if king is in check
        if (this.isInCheck(this.currentPlayer)) return false;

        // Check if king passes through check
        for (let c = col; c !== col + 2 * direction + direction; c += direction) {
            if (this.isSquareAttacked(row, c, this.currentPlayer === 'white' ? 'black' : 'white')) {
                return false;
            }
        }

        return true;
    }

    wouldBeInCheck(fromRow, fromCol, toRow, toCol) {
        // Make temporary move
        const piece = this.board[fromRow][fromCol];
        const captured = this.board[toRow][toCol];
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;

        let kingPos = this.kingPositions[piece.color];
        if (piece.type === 'king') {
            kingPos = { row: toRow, col: toCol };
        }

        const inCheck = this.isSquareAttacked(kingPos.row, kingPos.col, piece.color === 'white' ? 'black' : 'white');

        // Undo move
        this.board[fromRow][fromCol] = piece;
        this.board[toRow][toCol] = captured;

        return inCheck;
    }

    isInCheck(color) {
        const kingPos = this.kingPositions[color];
        return this.isSquareAttacked(kingPos.row, kingPos.col, color === 'white' ? 'black' : 'white');
    }

    isSquareAttacked(row, col, byColor) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board[r][c];
                if (piece && piece.color === byColor) {
                    const moves = this.getRawMoves(r, c);
                    if (moves.some(move => move.row === row && move.col === col)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    getRawMoves(row, col) {
        const piece = this.getPiece(row, col);
        if (!piece) return [];

        switch (piece.type) {
            case 'pawn': return this.getPawnMoves(row, col);
            case 'rook': return this.getRookMoves(row, col);
            case 'knight': return this.getKnightMoves(row, col);
            case 'bishop': return this.getBishopMoves(row, col);
            case 'queen': return this.getQueenMoves(row, col);
            case 'king': {
                const moves = [];
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        if (dr === 0 && dc === 0) continue;
                        const newRow = row + dr;
                        const newCol = col + dc;
                        if (newRow >= 0 && newRow < 8 && newCol >= 0 && newCol < 8) {
                            moves.push({ row: newRow, col: newCol });
                        }
                    }
                }
                return moves;
            }
            default: return [];
        }
    }

    isCheckmate(color) {
        if (!this.isInCheck(color)) return false;
        return this.getAllValidMoves(color).length === 0;
    }

    isStalemate(color) {
        if (this.isInCheck(color)) return false;
        return this.getAllValidMoves(color).length === 0;
    }

    getAllValidMoves(color) {
        const allMoves = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                // CRITICAL: Only get moves for pieces of the specified color
                if (piece && piece.color === color) {
                    const moves = this.getValidMoves(row, col);
                    moves.forEach(move => {
                        allMoves.push({
                            from: { row, col },
                            to: move
                        });
                    });
                }
            }
        }
        return allMoves;
    }

    undoMove() {
        if (this.moveHistory.length === 0) return false;

        const lastMove = this.moveHistory.pop();
        
        // Restore the piece to original position
        this.board[lastMove.from.row][lastMove.from.col] = lastMove.piece;
        this.board[lastMove.to.row][lastMove.to.col] = lastMove.captured;

        // Restore king position
        if (lastMove.piece.type === 'king') {
            this.kingPositions[lastMove.piece.color] = lastMove.from;
        }

        // Undo castling
        if (lastMove.castling) {
            const row = lastMove.to.row;
            const rookFromCol = lastMove.castling === 'kingside' ? lastMove.to.col - 1 : lastMove.to.col + 1;
            const rookToCol = lastMove.castling === 'kingside' ? 7 : 0;
            this.board[row][rookToCol] = this.board[row][rookFromCol];
            this.board[row][rookFromCol] = null;
        }

        // Undo en passant
        if (lastMove.enPassant) {
            const capturedPawnRow = lastMove.piece.color === 'white' ? lastMove.to.row + 1 : lastMove.to.row - 1;
            this.board[capturedPawnRow][lastMove.to.col] = lastMove.captured;
            this.board[lastMove.to.row][lastMove.to.col] = null;
        }

        // Restore captured piece
        if (lastMove.captured && !lastMove.enPassant) {
            const index = this.capturedPieces[lastMove.captured.color].lastIndexOf(lastMove.captured.symbol);
            if (index > -1) {
                this.capturedPieces[lastMove.captured.color].splice(index, 1);
            }
        }

        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        this.lastMove = this.moveHistory.length > 0 ? this.moveHistory[this.moveHistory.length - 1] : null;

        return true;
    }

    clone() {
        const clonedGame = new ChessGame(this.playerColor);
        clonedGame.board = this.board.map(row => row.map(cell => cell ? { ...cell } : null));
        clonedGame.currentPlayer = this.currentPlayer;
        clonedGame.playerColor = this.playerColor;
        clonedGame.kingPositions = {
            white: { ...this.kingPositions.white },
            black: { ...this.kingPositions.black }
        };
        clonedGame.castlingRights = {
            white: { ...this.castlingRights.white },
            black: { ...this.castlingRights.black }
        };
        clonedGame.enPassantTarget = this.enPassantTarget ? { ...this.enPassantTarget } : null;
        return clonedGame;
    }
}
