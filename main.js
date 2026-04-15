// Main game controller

let game;
let ai;
let playerColor = 'white';
let isPlayerTurn = true;
let hintMove = null;
let isAIThinking = false; // Prevent multiple AI moves at once

// Initialize game
function initGame() {
    playerColor = document.getElementById('playerColor').value;
    game = new ChessGame(playerColor);
    const difficulty = parseInt(document.getElementById('difficulty').value);
    ai = new ChessAI(difficulty);
    isPlayerTurn = playerColor === 'white';
    hintMove = null;
    isAIThinking = false; // Reset AI thinking state
    
    renderBoard();
    updateGameInfo();
    updateCapturedPieces();
    updateMoveHistory();

    // If player chose black, AI makes first move
    if (playerColor === 'black') {
        setTimeout(() => makeAIMove(), 500);
    }
}

// Render the chess board
function renderBoard() {
    const boardElement = document.getElementById('chessBoard');
    boardElement.innerHTML = '';

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            square.className = 'square';
            square.className += (row + col) % 2 === 0 ? ' light' : ' dark';
            square.dataset.row = row;
            square.dataset.col = col;

            const piece = game.getPiece(row, col);
            if (piece) {
                const pieceElement = document.createElement('span');
                pieceElement.className = 'piece';
                pieceElement.textContent = piece.symbol;
                // Make piece draggable only if it's the player's piece and it's their turn
                pieceElement.draggable = piece.color === game.playerColor && isPlayerTurn;
                square.appendChild(pieceElement);
            }

            // Highlight last move
            if (game.lastMove) {
                if ((row === game.lastMove.from.row && col === game.lastMove.from.col) ||
                    (row === game.lastMove.to.row && col === game.lastMove.to.col)) {
                    square.classList.add('last-move');
                }
            }

            // Highlight king in check
            if (piece && piece.type === 'king' && game.isInCheck(piece.color)) {
                square.classList.add('in-check');
            }

            // Highlight hint
            if (hintMove && 
                ((row === hintMove.from.row && col === hintMove.from.col) ||
                 (row === hintMove.to.row && col === hintMove.to.col))) {
                square.style.border = '3px solid #FFD700';
            }

            square.addEventListener('click', handleSquareClick);
            square.addEventListener('dragover', handleDragOver);
            square.addEventListener('drop', handleDrop);

            if (piece && piece.draggable) {
                square.addEventListener('dragstart', handleDragStart);
            }

            boardElement.appendChild(square);
        }
    }
}

// Handle square click
function handleSquareClick(e) {
    if (!isPlayerTurn) return;

    const square = e.currentTarget;
    const row = parseInt(square.dataset.row);
    const col = parseInt(square.dataset.col);

    if (game.selectedSquare) {
        // Try to move
        const fromRow = game.selectedSquare.row;
        const fromCol = game.selectedSquare.col;
        
        const validMoves = game.validMoves;
        const isValidMove = validMoves.some(move => move.row === row && move.col === col);

        if (isValidMove) {
            const result = game.movePiece(fromRow, fromCol, row, col);
            
            if (result === 'promotion') {
                showPromotionDialog(row, col);
            } else {
                game.selectedSquare = null;
                game.validMoves = [];
                hintMove = null;
                renderBoard();
                updateGameInfo();
                updateCapturedPieces();
                updateMoveHistory();
                checkGameOver();

                // Check if game is over before AI moves
                if (!game.isCheckmate(game.currentPlayer) && !game.isStalemate(game.currentPlayer)) {
                    // Verify it's actually AI's turn now
                    const aiColor = game.playerColor === 'white' ? 'black' : 'white';
                    if (game.currentPlayer === aiColor) {
                        isPlayerTurn = false;
                        setTimeout(() => makeAIMove(), 500);
                    } else {
                        console.error('Turn mismatch after player move!');
                        isPlayerTurn = true;
                    }
                }
            }
        } else {
            game.selectedSquare = null;
            game.validMoves = [];
            renderBoard();
        }
    } else {
        // Select piece
        const piece = game.getPiece(row, col);
        if (piece && piece.color === game.playerColor) {
            game.selectedSquare = { row, col };
            game.validMoves = game.getValidMoves(row, col);
            highlightValidMoves();
        }
    }
}

// Highlight valid moves
function highlightValidMoves() {
    const squares = document.querySelectorAll('.square');
    squares.forEach(square => {
        const row = parseInt(square.dataset.row);
        const col = parseInt(square.dataset.col);

        if (game.selectedSquare && row === game.selectedSquare.row && col === game.selectedSquare.col) {
            square.classList.add('selected');
        }

        const isValidMove = game.validMoves.some(move => move.row === row && move.col === col);
        if (isValidMove) {
            const targetPiece = game.getPiece(row, col);
            if (targetPiece) {
                square.classList.add('valid-capture');
            } else {
                square.classList.add('valid-move');
            }
        }
    });
}

// Drag and drop handlers
function handleDragStart(e) {
    if (!isPlayerTurn) {
        e.preventDefault();
        return;
    }
    const square = e.currentTarget;
    const row = parseInt(square.dataset.row);
    const col = parseInt(square.dataset.col);
    
    game.selectedSquare = { row, col };
    game.validMoves = game.getValidMoves(row, col);
    
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', JSON.stringify({ row, col }));
    
    setTimeout(() => highlightValidMoves(), 0);
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDrop(e) {
    e.preventDefault();
    
    if (!isPlayerTurn) return;

    const square = e.currentTarget;
    const toRow = parseInt(square.dataset.row);
    const toCol = parseInt(square.dataset.col);
    
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    const fromRow = data.row;
    const fromCol = data.col;

    const validMoves = game.validMoves;
    const isValidMove = validMoves.some(move => move.row === toRow && move.col === toCol);

    if (isValidMove) {
        const result = game.movePiece(fromRow, fromCol, toRow, toCol);
        
        if (result === 'promotion') {
            showPromotionDialog(toRow, toCol);
        } else {
            game.selectedSquare = null;
            game.validMoves = [];
            hintMove = null;
            renderBoard();
            updateGameInfo();
            updateCapturedPieces();
            updateMoveHistory();
            checkGameOver();

            // Check if game is over before AI moves
            if (!game.isCheckmate(game.currentPlayer) && !game.isStalemate(game.currentPlayer)) {
                // Verify it's actually AI's turn now
                const aiColor = game.playerColor === 'white' ? 'black' : 'white';
                if (game.currentPlayer === aiColor) {
                    isPlayerTurn = false;
                    setTimeout(() => makeAIMove(), 500);
                } else {
                    console.error('Turn mismatch after player drag-drop!');
                    isPlayerTurn = true;
                }
            }
        }
    } else {
        game.selectedSquare = null;
        game.validMoves = [];
        renderBoard();
    }
}

// Show promotion dialog
function showPromotionDialog(row, col) {
    const modal = document.getElementById('promotionModal');
    const piecesContainer = document.getElementById('promotionPieces');
    piecesContainer.innerHTML = '';

    const pieces = ['queen', 'rook', 'bishop', 'knight'];
    // Symbols match the actual piece colors now
    // WHITE pieces (hollow) - if player chose white
    // BLACK pieces (filled) - if player chose black
    const symbols = {
        white: { queen: '♕', rook: '♖', bishop: '♗', knight: '♘' },
        black: { queen: '♛', rook: '♜', bishop: '♝', knight: '♞' }
    };

    // Use the player's actual color choice to show correct symbols
    const playerPieceColor = game.playerColor;

    pieces.forEach(pieceType => {
        const pieceElement = document.createElement('div');
        pieceElement.className = 'promotion-piece';
        pieceElement.textContent = symbols[playerPieceColor][pieceType];
        pieceElement.onclick = () => {
            game.promotePawn(row, col, pieceType);
            modal.classList.add('hidden');
            hintMove = null;
            renderBoard();
            updateGameInfo();
            updateCapturedPieces();
            updateMoveHistory();
            checkGameOver();

            if (!game.isCheckmate(game.currentPlayer) && !game.isStalemate(game.currentPlayer)) {
                isPlayerTurn = false;
                setTimeout(() => makeAIMove(), 500);
            }
        };
        piecesContainer.appendChild(pieceElement);
    });

    modal.classList.remove('hidden');
}

// Make AI move
function makeAIMove() {
    // Prevent multiple AI moves at once
    if (isAIThinking) {
        console.warn('AI is already thinking, skipping duplicate call');
        return;
    }
    
    isAIThinking = true;
    document.getElementById('currentTurn').textContent = 'AI is thinking...';
    
    setTimeout(() => {
        // Determine AI's color (opposite of player's color)
        const aiColor = game.playerColor === 'white' ? 'black' : 'white';
        
        // Verify it's actually the AI's turn
        if (game.currentPlayer !== aiColor) {
            console.error('Not AI\'s turn! Current player:', game.currentPlayer, 'AI color:', aiColor);
            isPlayerTurn = true;
            isAIThinking = false;
            updateGameInfo();
            return;
        }
        
        const bestMove = ai.getBestMove(game);
        
        if (bestMove) {
            // Double-check the piece belongs to AI
            const piece = game.getPiece(bestMove.from.row, bestMove.from.col);
            if (!piece || piece.color !== aiColor) {
                console.error('AI trying to move wrong color piece!');
                isPlayerTurn = true;
                isAIThinking = false;
                updateGameInfo();
                return;
            }
            
            game.movePiece(
                bestMove.from.row,
                bestMove.from.col,
                bestMove.to.row,
                bestMove.to.col,
                true
            );

            renderBoard();
            updateGameInfo();
            updateCapturedPieces();
            updateMoveHistory();
            checkGameOver();

            if (!game.isCheckmate(game.currentPlayer) && !game.isStalemate(game.currentPlayer)) {
                isPlayerTurn = true;
            }
        } else {
            // No valid move found - shouldn't happen
            console.error('AI has no valid moves!');
            isPlayerTurn = true;
        }
        
        isAIThinking = false;
    }, 100);
}

// Update game info
function updateGameInfo() {
    const turnText = game.currentPlayer === 'white' ? "White's Turn" : "Black's Turn";
    document.getElementById('currentTurn').textContent = turnText;
}

// Update captured pieces
function updateCapturedPieces() {
    document.getElementById('capturedWhite').innerHTML = 
        game.capturedPieces.white.map(p => `<span class="captured-piece">${p}</span>`).join('');
    document.getElementById('capturedBlack').innerHTML = 
        game.capturedPieces.black.map(p => `<span class="captured-piece">${p}</span>`).join('');
}

// Update move history
function updateMoveHistory() {
    const moveList = document.getElementById('moveList');
    moveList.innerHTML = '';

    for (let i = 0; i < game.moveHistory.length; i += 2) {
        const moveItem = document.createElement('div');
        moveItem.className = 'move-item';
        
        const moveNumber = Math.floor(i / 2) + 1;
        const whiteMove = game.moveHistory[i];
        const blackMove = game.moveHistory[i + 1];

        let moveText = `<span class="move-number">${moveNumber}.</span> `;
        moveText += formatMove(whiteMove);
        if (blackMove) {
            moveText += ' ' + formatMove(blackMove);
        }

        moveItem.innerHTML = moveText;
        moveList.appendChild(moveItem);
    }

    // Scroll to bottom
    moveList.scrollTop = moveList.scrollHeight;
}

// Format move notation
function formatMove(move) {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const from = files[move.from.col] + (8 - move.from.row);
    const to = files[move.to.col] + (8 - move.to.row);
    
    let notation = '';
    if (move.castling) {
        notation = move.castling === 'kingside' ? 'O-O' : 'O-O-O';
    } else {
        const pieceSymbol = move.piece.type === 'pawn' ? '' : move.piece.type[0].toUpperCase();
        const capture = move.captured ? 'x' : '';
        notation = pieceSymbol + from + capture + to;
        if (move.promotion) {
            notation += '=' + move.promotion[0].toUpperCase();
        }
    }
    
    return notation;
}

// Check game over
function checkGameOver() {
    const statusElement = document.getElementById('gameStatus');
    
    if (game.isCheckmate(game.currentPlayer)) {
        const winner = game.currentPlayer === 'white' ? 'Black' : 'White';
        statusElement.textContent = `Checkmate! ${winner} wins!`;
        isPlayerTurn = false;
    } else if (game.isStalemate(game.currentPlayer)) {
        statusElement.textContent = 'Stalemate! Draw!';
        isPlayerTurn = false;
    } else if (game.isInCheck(game.currentPlayer)) {
        statusElement.textContent = 'Check!';
    } else {
        statusElement.textContent = '';
    }
}

// Event listeners
document.getElementById('newGameBtn').addEventListener('click', () => {
    initGame();
});

document.getElementById('undoBtn').addEventListener('click', () => {
    if (!isPlayerTurn) return;
    
    // Undo player move and AI move
    if (game.undoMove()) {
        game.undoMove();
        hintMove = null;
        renderBoard();
        updateGameInfo();
        updateCapturedPieces();
        updateMoveHistory();
        document.getElementById('gameStatus').textContent = '';
    }
});

document.getElementById('hintBtn').addEventListener('click', () => {
    if (!isPlayerTurn) return;
    
    hintMove = ai.getHint(game);
    renderBoard();
    
    setTimeout(() => {
        hintMove = null;
        renderBoard();
    }, 3000);
});

document.getElementById('difficulty').addEventListener('change', (e) => {
    ai.setDifficulty(parseInt(e.target.value));
});

// Initialize game on page load
window.addEventListener('load', () => {
    initGame();
});
