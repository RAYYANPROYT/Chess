// Chess AI using Minimax with Alpha-Beta Pruning

class ChessAI {
    constructor(difficulty = 2) {
        this.difficulty = difficulty; // 1=easy, 2=medium, 3=hard
        this.maxDepth = difficulty + 1; // Search depth: Easy=2, Medium=3, Hard=4
        this.maxTime = 2500; // Maximum thinking time in milliseconds (2.5 seconds)
        this.startTime = 0;
        this.pieceValues = {
            'pawn': 100,
            'knight': 320,
            'bishop': 330,
            'rook': 500,
            'queen': 900,
            'king': 20000
        };

        // Position tables for piece placement evaluation
        this.pawnTable = [
            [0,  0,  0,  0,  0,  0,  0,  0],
            [50, 50, 50, 50, 50, 50, 50, 50],
            [10, 10, 20, 30, 30, 20, 10, 10],
            [5,  5, 10, 25, 25, 10,  5,  5],
            [0,  0,  0, 20, 20,  0,  0,  0],
            [5, -5,-10,  0,  0,-10, -5,  5],
            [5, 10, 10,-20,-20, 10, 10,  5],
            [0,  0,  0,  0,  0,  0,  0,  0]
        ];

        this.knightTable = [
            [-50,-40,-30,-30,-30,-30,-40,-50],
            [-40,-20,  0,  0,  0,  0,-20,-40],
            [-30,  0, 10, 15, 15, 10,  0,-30],
            [-30,  5, 15, 20, 20, 15,  5,-30],
            [-30,  0, 15, 20, 20, 15,  0,-30],
            [-30,  5, 10, 15, 15, 10,  5,-30],
            [-40,-20,  0,  5,  5,  0,-20,-40],
            [-50,-40,-30,-30,-30,-30,-40,-50]
        ];

        this.bishopTable = [
            [-20,-10,-10,-10,-10,-10,-10,-20],
            [-10,  0,  0,  0,  0,  0,  0,-10],
            [-10,  0,  5, 10, 10,  5,  0,-10],
            [-10,  5,  5, 10, 10,  5,  5,-10],
            [-10,  0, 10, 10, 10, 10,  0,-10],
            [-10, 10, 10, 10, 10, 10, 10,-10],
            [-10,  5,  0,  0,  0,  0,  5,-10],
            [-20,-10,-10,-10,-10,-10,-10,-20]
        ];

        this.rookTable = [
            [0,  0,  0,  0,  0,  0,  0,  0],
            [5, 10, 10, 10, 10, 10, 10,  5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [0,  0,  0,  5,  5,  0,  0,  0]
        ];

        this.queenTable = [
            [-20,-10,-10, -5, -5,-10,-10,-20],
            [-10,  0,  0,  0,  0,  0,  0,-10],
            [-10,  0,  5,  5,  5,  5,  0,-10],
            [-5,  0,  5,  5,  5,  5,  0, -5],
            [0,  0,  5,  5,  5,  5,  0, -5],
            [-10,  5,  5,  5,  5,  5,  0,-10],
            [-10,  0,  5,  0,  0,  0,  0,-10],
            [-20,-10,-10, -5, -5,-10,-10,-20]
        ];

        this.kingMiddleGameTable = [
            [-30,-40,-40,-50,-50,-40,-40,-30],
            [-30,-40,-40,-50,-50,-40,-40,-30],
            [-30,-40,-40,-50,-50,-40,-40,-30],
            [-30,-40,-40,-50,-50,-40,-40,-30],
            [-20,-30,-30,-40,-40,-30,-30,-20],
            [-10,-20,-20,-20,-20,-20,-20,-10],
            [20, 20,  0,  0,  0,  0, 20, 20],
            [20, 30, 10,  0,  0, 10, 30, 20]
        ];
    }

    setDifficulty(level) {
        this.difficulty = level;
        this.maxDepth = level + 1; // Easy=2, Medium=3, Hard=4
    }

    getBestMove(game) {
        this.startTime = Date.now();
        let bestMove = null;
        let bestValue = -Infinity;
        const alpha = -Infinity;
        const beta = Infinity;

        const allMoves = game.getAllValidMoves(game.currentPlayer);

        // Prioritize moves for better pruning
        const orderedMoves = this.orderMoves(game, allMoves);

        for (const move of orderedMoves) {
            // Check time limit
            if (Date.now() - this.startTime > this.maxTime) {
                break;
            }

            const clonedGame = game.clone();
            clonedGame.movePiece(move.from.row, move.from.col, move.to.row, move.to.col, true);

            const value = -this.minimax(clonedGame, this.maxDepth - 1, -beta, -alpha, false);

            if (value > bestValue) {
                bestValue = value;
                bestMove = move;
            }

            // For easy mode, add some randomness
            if (this.difficulty === 1 && Math.random() < 0.3) {
                bestMove = orderedMoves[Math.floor(Math.random() * Math.min(5, orderedMoves.length))];
                break;
            }
        }

        const endTime = Date.now();
        console.log(`AI thinking time: ${endTime - this.startTime}ms, Depth: ${this.maxDepth}, Best value: ${bestValue}`);

        return bestMove || allMoves[0]; // Return best move or first valid move
    }

    orderMoves(game, moves) {
        // Simple move ordering: captures first, then center control
        return moves.sort((a, b) => {
            const scoreA = this.scoreMoveOrdering(game, a);
            const scoreB = this.scoreMoveOrdering(game, b);
            return scoreB - scoreA;
        });
    }

    scoreMoveOrdering(game, move) {
        let score = 0;
        
        // Prioritize captures
        const targetPiece = game.getPiece(move.to.row, move.to.col);
        if (targetPiece) {
            score += this.pieceValues[targetPiece.type];
        }
        
        // Prioritize center control
        const centerSquares = [[3, 3], [3, 4], [4, 3], [4, 4]];
        if (centerSquares.some(([r, c]) => r === move.to.row && c === move.to.col)) {
            score += 50;
        }
        
        return score;
    }

    minimax(game, depth, alpha, beta, isMaximizing) {
        // Check time limit
        if (Date.now() - this.startTime > this.maxTime) {
            return this.evaluatePosition(game);
        }

        if (depth === 0) {
            return this.evaluatePosition(game);
        }

        // Check for game over
        if (game.isCheckmate(game.currentPlayer)) {
            return isMaximizing ? -100000 : 100000;
        }
        if (game.isStalemate(game.currentPlayer)) {
            return 0;
        }

        const moves = game.getAllValidMoves(game.currentPlayer);

        if (moves.length === 0) {
            return this.evaluatePosition(game);
        }

        let bestValue = -Infinity;

        for (const move of moves) {
            const clonedGame = game.clone();
            clonedGame.movePiece(move.from.row, move.from.col, move.to.row, move.to.col, true);

            const value = -this.minimax(clonedGame, depth - 1, -beta, -alpha, !isMaximizing);

            bestValue = Math.max(bestValue, value);
            alpha = Math.max(alpha, value);

            if (alpha >= beta) {
                break; // Beta cutoff
            }
        }

        return bestValue;
    }

    evaluatePosition(game) {
        let score = 0;

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = game.board[row][col];
                if (piece) {
                    const value = this.evaluatePiece(piece, row, col);
                    score += piece.color === game.currentPlayer ? value : -value;
                }
            }
        }

        // Bonus for controlling center
        score += this.evaluateCenter(game) * 10;

        // Bonus for king safety
        score += this.evaluateKingSafety(game, game.currentPlayer) * 5;
        score -= this.evaluateKingSafety(game, game.currentPlayer === 'white' ? 'black' : 'white') * 5;

        // Mobility bonus
        score += game.getAllValidMoves(game.currentPlayer).length * 2;

        return score;
    }

    evaluatePiece(piece, row, col) {
        let value = this.pieceValues[piece.type];

        // Add positional bonus
        const posRow = piece.color === 'white' ? 7 - row : row;

        switch (piece.type) {
            case 'pawn':
                value += this.pawnTable[posRow][col];
                break;
            case 'knight':
                value += this.knightTable[posRow][col];
                break;
            case 'bishop':
                value += this.bishopTable[posRow][col];
                break;
            case 'rook':
                value += this.rookTable[posRow][col];
                break;
            case 'queen':
                value += this.queenTable[posRow][col];
                break;
            case 'king':
                value += this.kingMiddleGameTable[posRow][col];
                break;
        }

        return value;
    }

    evaluateCenter(game) {
        let score = 0;
        const centerSquares = [
            [3, 3], [3, 4], [4, 3], [4, 4]
        ];

        for (const [row, col] of centerSquares) {
            const piece = game.board[row][col];
            if (piece && piece.color === game.currentPlayer) {
                score += 10;
            }
        }

        return score;
    }

    evaluateKingSafety(game, color) {
        const kingPos = game.kingPositions[color];
        let safety = 0;

        // Check for pieces around the king
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const piece = game.getPiece(kingPos.row + dr, kingPos.col + dc);
                if (piece && piece.color === color) {
                    safety += 5;
                }
            }
        }

        return safety;
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    getHint(game) {
        // Get the best move as a hint
        return this.getBestMove(game);
    }
}
