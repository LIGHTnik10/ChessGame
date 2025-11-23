// Chess Game - Complete Implementation

class ChessGame {
    constructor() {
        this.board = [];
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.validMoves = [];
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.isFlipped = false;
        this.lastMove = null;
        this.enPassantTarget = null;
        this.castlingRights = {
            white: { kingSide: true, queenSide: true },
            black: { kingSide: true, queenSide: true }
        };

        // Piece Unicode symbols
        this.pieces = {
            white: {
                king: '♔',
                queen: '♕',
                rook: '♖',
                bishop: '♗',
                knight: '♘',
                pawn: '♙'
            },
            black: {
                king: '♚',
                queen: '♛',
                rook: '♜',
                bishop: '♝',
                knight: '♞',
                pawn: '♟'
            }
        };

        this.initBoard();
        this.renderBoard();
        this.attachEventListeners();
    }

    initBoard() {
        // Initialize empty board
        this.board = Array(8).fill(null).map(() => Array(8).fill(null));

        // Set up pieces
        const backRow = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

        // Black pieces
        for (let col = 0; col < 8; col++) {
            this.board[0][col] = { type: backRow[col], color: 'black', hasMoved: false };
            this.board[1][col] = { type: 'pawn', color: 'black', hasMoved: false };
        }

        // White pieces
        for (let col = 0; col < 8; col++) {
            this.board[6][col] = { type: 'pawn', color: 'white', hasMoved: false };
            this.board[7][col] = { type: backRow[col], color: 'white', hasMoved: false };
        }
    }

    renderBoard() {
        const boardElement = document.getElementById('chessboard');
        boardElement.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                const displayRow = this.isFlipped ? 7 - row : row;
                const displayCol = this.isFlipped ? 7 - col : col;

                square.className = 'square';
                square.className += (displayRow + displayCol) % 2 === 0 ? ' light' : ' dark';
                square.dataset.row = row;
                square.dataset.col = col;

                const piece = this.board[row][col];
                if (piece) {
                    const pieceElement = document.createElement('span');
                    pieceElement.className = 'piece';
                    pieceElement.textContent = this.pieces[piece.color][piece.type];
                    square.appendChild(pieceElement);
                    square.classList.add('has-piece');
                }

                // Highlight selected square
                if (this.selectedSquare && this.selectedSquare.row === row && this.selectedSquare.col === col) {
                    square.classList.add('selected');
                }

                // Highlight valid moves
                if (this.validMoves.some(move => move.row === row && move.col === col)) {
                    square.classList.add('valid-move');
                }

                // Highlight last move
                if (this.lastMove) {
                    if ((this.lastMove.from.row === row && this.lastMove.from.col === col) ||
                        (this.lastMove.to.row === row && this.lastMove.to.col === col)) {
                        square.classList.add('last-move');
                    }
                }

                // Highlight if king is in check
                if (piece && piece.type === 'king' && this.isInCheck(piece.color)) {
                    square.classList.add('in-check');
                }

                square.addEventListener('click', () => this.handleSquareClick(row, col));
                boardElement.appendChild(square);
            }
        }

        this.updateGameStatus();
    }

    handleSquareClick(row, col) {
        const piece = this.board[row][col];

        // If a square is selected and this is a valid move
        if (this.selectedSquare && this.validMoves.some(move => move.row === row && move.col === col)) {
            this.makeMove(this.selectedSquare, { row, col });
            this.selectedSquare = null;
            this.validMoves = [];
            this.renderBoard();
            return;
        }

        // Select a piece
        if (piece && piece.color === this.currentPlayer) {
            this.selectedSquare = { row, col };
            this.validMoves = this.getValidMoves(row, col);
            this.renderBoard();
        } else {
            this.selectedSquare = null;
            this.validMoves = [];
            this.renderBoard();
        }
    }

    getValidMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];

        let moves = [];

        switch (piece.type) {
            case 'pawn':
                moves = this.getPawnMoves(row, col, piece.color);
                break;
            case 'rook':
                moves = this.getRookMoves(row, col, piece.color);
                break;
            case 'knight':
                moves = this.getKnightMoves(row, col, piece.color);
                break;
            case 'bishop':
                moves = this.getBishopMoves(row, col, piece.color);
                break;
            case 'queen':
                moves = this.getQueenMoves(row, col, piece.color);
                break;
            case 'king':
                moves = this.getKingMoves(row, col, piece.color);
                break;
        }

        // Filter out moves that would leave king in check
        return moves.filter(move => !this.wouldBeInCheck(piece.color, { row, col }, move));
    }

    getPawnMoves(row, col, color) {
        const moves = [];
        const direction = color === 'white' ? -1 : 1;
        const startRow = color === 'white' ? 6 : 1;

        // Move forward one square
        if (this.isValidSquare(row + direction, col) && !this.board[row + direction][col]) {
            moves.push({ row: row + direction, col });

            // Move forward two squares from starting position
            if (row === startRow && !this.board[row + 2 * direction][col]) {
                moves.push({ row: row + 2 * direction, col });
            }
        }

        // Capture diagonally
        for (let dc of [-1, 1]) {
            const newRow = row + direction;
            const newCol = col + dc;
            if (this.isValidSquare(newRow, newCol)) {
                const target = this.board[newRow][newCol];
                if (target && target.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }

                // En passant
                if (this.enPassantTarget &&
                    this.enPassantTarget.row === newRow &&
                    this.enPassantTarget.col === newCol) {
                    moves.push({ row: newRow, col: newCol, isEnPassant: true });
                }
            }
        }

        return moves;
    }

    getRookMoves(row, col, color) {
        const moves = [];
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];

        for (let [dr, dc] of directions) {
            let newRow = row + dr;
            let newCol = col + dc;

            while (this.isValidSquare(newRow, newCol)) {
                const target = this.board[newRow][newCol];
                if (!target) {
                    moves.push({ row: newRow, col: newCol });
                } else {
                    if (target.color !== color) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break;
                }
                newRow += dr;
                newCol += dc;
            }
        }

        return moves;
    }

    getKnightMoves(row, col, color) {
        const moves = [];
        const knightMoves = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1]
        ];

        for (let [dr, dc] of knightMoves) {
            const newRow = row + dr;
            const newCol = col + dc;

            if (this.isValidSquare(newRow, newCol)) {
                const target = this.board[newRow][newCol];
                if (!target || target.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }

        return moves;
    }

    getBishopMoves(row, col, color) {
        const moves = [];
        const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

        for (let [dr, dc] of directions) {
            let newRow = row + dr;
            let newCol = col + dc;

            while (this.isValidSquare(newRow, newCol)) {
                const target = this.board[newRow][newCol];
                if (!target) {
                    moves.push({ row: newRow, col: newCol });
                } else {
                    if (target.color !== color) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break;
                }
                newRow += dr;
                newCol += dc;
            }
        }

        return moves;
    }

    getQueenMoves(row, col, color) {
        return [...this.getRookMoves(row, col, color), ...this.getBishopMoves(row, col, color)];
    }

    getKingMoves(row, col, color) {
        const moves = [];
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        for (let [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;

            if (this.isValidSquare(newRow, newCol)) {
                const target = this.board[newRow][newCol];
                if (!target || target.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }

        // Castling
        const piece = this.board[row][col];
        if (!piece.hasMoved && !this.isInCheck(color)) {
            // King-side castling
            if (this.castlingRights[color].kingSide) {
                const rook = this.board[row][7];
                if (rook && !rook.hasMoved &&
                    !this.board[row][5] && !this.board[row][6]) {
                    if (!this.isSquareAttacked(row, 5, color) && !this.isSquareAttacked(row, 6, color)) {
                        moves.push({ row, col: 6, isCastling: true, rookCol: 7 });
                    }
                }
            }

            // Queen-side castling
            if (this.castlingRights[color].queenSide) {
                const rook = this.board[row][0];
                if (rook && !rook.hasMoved &&
                    !this.board[row][1] && !this.board[row][2] && !this.board[row][3]) {
                    if (!this.isSquareAttacked(row, 2, color) && !this.isSquareAttacked(row, 3, color)) {
                        moves.push({ row, col: 2, isCastling: true, rookCol: 0 });
                    }
                }
            }
        }

        return moves;
    }

    isValidSquare(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }

    makeMove(from, to) {
        const piece = this.board[from.row][from.col];
        const capturedPiece = this.board[to.row][to.col];

        // Store move for history
        const move = {
            from: { ...from },
            to: { ...to },
            piece: { ...piece },
            capturedPiece: capturedPiece ? { ...capturedPiece } : null,
            enPassantTarget: this.enPassantTarget,
            castlingRights: JSON.parse(JSON.stringify(this.castlingRights))
        };

        // Handle captures
        if (capturedPiece) {
            this.capturedPieces[this.currentPlayer].push(capturedPiece);
        }

        // Handle en passant capture
        if (to.isEnPassant) {
            const captureRow = this.currentPlayer === 'white' ? to.row + 1 : to.row - 1;
            const enPassantCaptured = this.board[captureRow][to.col];
            this.capturedPieces[this.currentPlayer].push(enPassantCaptured);
            this.board[captureRow][to.col] = null;
            move.enPassantCapture = { row: captureRow, col: to.col };
        }

        // Handle castling
        if (to.isCastling) {
            const rookFromCol = to.rookCol;
            const rookToCol = to.col === 6 ? 5 : 3;
            this.board[to.row][rookToCol] = this.board[to.row][rookFromCol];
            this.board[to.row][rookFromCol] = null;
            this.board[to.row][rookToCol].hasMoved = true;
            move.castling = { rookFrom: rookFromCol, rookTo: rookToCol };
        }

        // Move piece
        this.board[to.row][to.col] = piece;
        this.board[from.row][from.col] = null;
        piece.hasMoved = true;

        // Update en passant target
        this.enPassantTarget = null;
        if (piece.type === 'pawn' && Math.abs(to.row - from.row) === 2) {
            this.enPassantTarget = {
                row: (from.row + to.row) / 2,
                col: to.col
            };
        }

        // Update castling rights
        if (piece.type === 'king') {
            this.castlingRights[piece.color].kingSide = false;
            this.castlingRights[piece.color].queenSide = false;
        }
        if (piece.type === 'rook') {
            if (from.col === 0) this.castlingRights[piece.color].queenSide = false;
            if (from.col === 7) this.castlingRights[piece.color].kingSide = false;
        }

        // Handle pawn promotion
        if (piece.type === 'pawn' && (to.row === 0 || to.row === 7)) {
            this.board[to.row][to.col] = { type: 'queen', color: piece.color, hasMoved: true };
            move.promotion = true;
        }

        this.moveHistory.push(move);
        this.lastMove = { from, to };

        // Switch player
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';

        this.updateMoveHistory();
        this.updateCapturedPieces();
    }

    wouldBeInCheck(color, from, to) {
        // Simulate the move
        const tempBoard = this.board.map(row => [...row]);
        const tempPiece = this.board[from.row][from.col];

        this.board[to.row][to.col] = tempPiece;
        this.board[from.row][from.col] = null;

        // Handle en passant in simulation
        if (to.isEnPassant) {
            const captureRow = color === 'white' ? to.row + 1 : to.row - 1;
            this.board[captureRow][to.col] = null;
        }

        const inCheck = this.isInCheck(color);

        // Restore board
        this.board = tempBoard;

        return inCheck;
    }

    isInCheck(color) {
        const kingPos = this.findKing(color);
        if (!kingPos) return false;

        return this.isSquareAttacked(kingPos.row, kingPos.col, color);
    }

    isSquareAttacked(row, col, byColor) {
        const attackerColor = byColor === 'white' ? 'black' : 'white';

        // Check for attacks from all opponent pieces
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board[r][c];
                if (piece && piece.color === attackerColor) {
                    const moves = this.getPieceMoves(r, c, piece);
                    if (moves.some(move => move.row === row && move.col === col)) {
                        return true;
                    }
                }
            }
        }

        return false;
    }

    getPieceMoves(row, col, piece) {
        // Get raw moves without check validation
        switch (piece.type) {
            case 'pawn':
                return this.getPawnAttacks(row, col, piece.color);
            case 'rook':
                return this.getRookMoves(row, col, piece.color);
            case 'knight':
                return this.getKnightMoves(row, col, piece.color);
            case 'bishop':
                return this.getBishopMoves(row, col, piece.color);
            case 'queen':
                return this.getQueenMoves(row, col, piece.color);
            case 'king':
                return this.getKingBasicMoves(row, col, piece.color);
            default:
                return [];
        }
    }

    getPawnAttacks(row, col, color) {
        const attacks = [];
        const direction = color === 'white' ? -1 : 1;

        for (let dc of [-1, 1]) {
            const newRow = row + direction;
            const newCol = col + dc;
            if (this.isValidSquare(newRow, newCol)) {
                attacks.push({ row: newRow, col: newCol });
            }
        }

        return attacks;
    }

    getKingBasicMoves(row, col, color) {
        const moves = [];
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        for (let [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;

            if (this.isValidSquare(newRow, newCol)) {
                const target = this.board[newRow][newCol];
                if (!target || target.color !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }

        return moves;
    }

    findKing(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    return { row, col };
                }
            }
        }
        return null;
    }

    isCheckmate(color) {
        if (!this.isInCheck(color)) return false;

        // Check if any piece can make a legal move
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const validMoves = this.getValidMoves(row, col);
                    if (validMoves.length > 0) {
                        return false;
                    }
                }
            }
        }

        return true;
    }

    isStalemate(color) {
        if (this.isInCheck(color)) return false;

        // Check if any piece can make a legal move
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const validMoves = this.getValidMoves(row, col);
                    if (validMoves.length > 0) {
                        return false;
                    }
                }
            }
        }

        return true;
    }

    updateGameStatus() {
        const turnIndicator = document.getElementById('turn-indicator');
        const gameMessage = document.getElementById('game-message');

        const playerInfos = document.querySelectorAll('.player-info');
        playerInfos.forEach(info => {
            if ((this.currentPlayer === 'white' && info.classList.contains('player-white')) ||
                (this.currentPlayer === 'black' && info.classList.contains('player-black'))) {
                info.classList.add('active');
            } else {
                info.classList.remove('active');
            }
        });

        if (this.isCheckmate(this.currentPlayer)) {
            const winner = this.currentPlayer === 'white' ? 'Black' : 'White';
            turnIndicator.textContent = `Checkmate! ${winner} wins!`;
            gameMessage.textContent = '🎉 Game Over';
            gameMessage.className = 'game-message checkmate';
        } else if (this.isStalemate(this.currentPlayer)) {
            turnIndicator.textContent = 'Stalemate!';
            gameMessage.textContent = 'Game drawn';
            gameMessage.className = 'game-message';
        } else if (this.isInCheck(this.currentPlayer)) {
            turnIndicator.textContent = `${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)}'s turn`;
            gameMessage.textContent = '⚠️ Check!';
            gameMessage.className = 'game-message check';
        } else {
            turnIndicator.textContent = `${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)}'s turn`;
            gameMessage.textContent = '';
            gameMessage.className = 'game-message';
        }
    }

    updateMoveHistory() {
        const movesList = document.getElementById('moves-list');
        movesList.innerHTML = '';

        for (let i = 0; i < this.moveHistory.length; i += 2) {
            const moveEntry = document.createElement('div');
            moveEntry.className = 'move-entry';

            const moveNumber = document.createElement('span');
            moveNumber.className = 'move-number';
            moveNumber.textContent = `${Math.floor(i / 2) + 1}.`;

            const moveText = document.createElement('span');
            moveText.className = 'move-text';

            const whiteMove = this.formatMove(this.moveHistory[i]);
            const whiteMoveSpan = document.createElement('span');
            whiteMoveSpan.textContent = whiteMove;
            moveText.appendChild(whiteMoveSpan);

            if (i + 1 < this.moveHistory.length) {
                const blackMove = this.formatMove(this.moveHistory[i + 1]);
                const blackMoveSpan = document.createElement('span');
                blackMoveSpan.textContent = blackMove;
                moveText.appendChild(blackMoveSpan);
            }

            moveEntry.appendChild(moveNumber);
            moveEntry.appendChild(moveText);
            movesList.appendChild(moveEntry);
        }

        movesList.scrollTop = movesList.scrollHeight;
    }

    formatMove(move) {
        const files = 'abcdefgh';
        const fromSquare = files[move.from.col] + (8 - move.from.row);
        const toSquare = files[move.to.col] + (8 - move.to.row);

        let moveStr = '';

        if (move.castling) {
            moveStr = move.to.col === 6 ? 'O-O' : 'O-O-O';
        } else {
            const pieceSymbol = move.piece.type === 'pawn' ? '' :
                this.pieces[move.piece.color][move.piece.type];
            const capture = move.capturedPiece || move.enPassantCapture ? 'x' : '';
            moveStr = `${pieceSymbol}${capture}${toSquare}`;
        }

        return moveStr;
    }

    updateCapturedPieces() {
        const capturedWhite = document.getElementById('captured-white');
        const capturedBlack = document.getElementById('captured-black');

        capturedWhite.innerHTML = '';
        capturedBlack.innerHTML = '';

        this.capturedPieces.black.forEach(piece => {
            const pieceSpan = document.createElement('span');
            pieceSpan.className = 'captured-piece';
            pieceSpan.textContent = this.pieces[piece.color][piece.type];
            capturedWhite.appendChild(pieceSpan);
        });

        this.capturedPieces.white.forEach(piece => {
            const pieceSpan = document.createElement('span');
            pieceSpan.className = 'captured-piece';
            pieceSpan.textContent = this.pieces[piece.color][piece.type];
            capturedBlack.appendChild(pieceSpan);
        });
    }

    newGame() {
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.validMoves = [];
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.lastMove = null;
        this.enPassantTarget = null;
        this.castlingRights = {
            white: { kingSide: true, queenSide: true },
            black: { kingSide: true, queenSide: true }
        };

        this.initBoard();
        this.renderBoard();
        this.updateMoveHistory();
        this.updateCapturedPieces();
    }

    undoMove() {
        if (this.moveHistory.length === 0) return;

        const move = this.moveHistory.pop();

        // Restore piece
        this.board[move.from.row][move.from.col] = move.piece;
        this.board[move.to.row][move.to.col] = move.capturedPiece;

        // Restore en passant capture
        if (move.enPassantCapture) {
            const capturedPawn = this.capturedPieces[move.piece.color].pop();
            this.board[move.enPassantCapture.row][move.enPassantCapture.col] = capturedPawn;
        }

        // Restore castling
        if (move.castling) {
            this.board[move.to.row][move.castling.rookFrom] = this.board[move.to.row][move.castling.rookTo];
            this.board[move.to.row][move.castling.rookTo] = null;
        }

        // Remove captured piece from list
        if (move.capturedPiece) {
            this.capturedPieces[move.piece.color].pop();
        }

        // Restore en passant target
        this.enPassantTarget = move.enPassantTarget;

        // Restore castling rights
        this.castlingRights = move.castlingRights;

        // Restore last move
        this.lastMove = this.moveHistory.length > 0 ?
            this.moveHistory[this.moveHistory.length - 1] : null;

        // Switch player
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';

        this.selectedSquare = null;
        this.validMoves = [];
        this.renderBoard();
        this.updateMoveHistory();
        this.updateCapturedPieces();
    }

    flipBoard() {
        this.isFlipped = !this.isFlipped;
        this.renderBoard();
    }

    attachEventListeners() {
        document.getElementById('new-game').addEventListener('click', () => {
            if (confirm('Start a new game? Current game will be lost.')) {
                this.newGame();
            }
        });

        document.getElementById('undo-move').addEventListener('click', () => {
            this.undoMove();
        });

        document.getElementById('flip-board').addEventListener('click', () => {
            this.flipBoard();
        });
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new ChessGame();
});
