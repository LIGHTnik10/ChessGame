# ♟️ Chess Game - Chess.com Clone

A fully functional chess game built with vanilla JavaScript, HTML, and CSS. Play chess in your browser with a beautiful, modern interface inspired by Chess.com.

## Features

### Core Chess Mechanics
- ✅ Complete chess rules implementation
- ✅ All piece movements (Pawn, Rook, Knight, Bishop, Queen, King)
- ✅ Check and checkmate detection
- ✅ Stalemate detection
- ✅ Move validation (prevents illegal moves)

### Special Moves
- ✅ **Castling** (King-side and Queen-side)
- ✅ **En Passant** capture
- ✅ **Pawn Promotion** (automatic queen promotion)

### User Interface
- 🎨 Beautiful, responsive design
- 📱 Mobile-friendly layout
- 🔄 Board flip functionality
- 📝 Move history with algebraic notation
- 👑 Captured pieces display
- 💡 Visual move indicators
- ⚡ Highlight last move
- 🎯 Valid move highlighting
- ⚠️ Check indicator

### Game Controls
- 🆕 New Game button
- ↩️ Undo move functionality
- 🔄 Flip board view
- 📊 Real-time game status

## How to Play

1. **Open the game**: Simply open `index.html` in your web browser
2. **Make a move**:
   - Click on a piece to select it
   - Valid moves will be highlighted
   - Click on a highlighted square to move
3. **Special moves**:
   - **Castle**: Move your king two squares toward a rook to castle
   - **En Passant**: Capture an opponent's pawn that just moved two squares
   - **Promotion**: Pawns automatically promote to queens when reaching the end
4. **Game controls**:
   - Click "New Game" to start fresh
   - Click "Undo" to take back your last move
   - Click "Flip Board" to change perspective

## Technical Details

### Files Structure
```
ChessGame/
├── index.html      # Main HTML structure
├── styles.css      # All styling and animations
├── chess.js        # Complete chess game logic
└── README.md       # This file
```

### Game Logic Highlights

**Board Representation**
- 8x8 2D array representing the chessboard
- Each square can contain a piece object with type, color, and move status

**Move Validation**
- Validates all piece movements according to chess rules
- Prevents moves that would leave the king in check
- Handles special move conditions (castling rights, en passant timing)

**Check Detection**
- Scans all opponent pieces to detect attacks on the king
- Validates that moves don't result in self-check

**Game State Management**
- Tracks current player turn
- Maintains move history for undo functionality
- Monitors castling rights and en passant opportunities
- Detects checkmate and stalemate conditions

## Chess Rules Implemented

### Piece Movements
- **Pawn**: Moves forward one square (two on first move), captures diagonally
- **Rook**: Moves horizontally or vertically any number of squares
- **Knight**: Moves in L-shape (2+1 squares), can jump over pieces
- **Bishop**: Moves diagonally any number of squares
- **Queen**: Combines rook and bishop movements
- **King**: Moves one square in any direction

### Special Rules
- **Check**: King under attack must be protected or moved
- **Checkmate**: King in check with no legal moves - game over
- **Stalemate**: No legal moves available but not in check - draw
- **Castling**: King and rook special move (requires neither piece has moved)
- **En Passant**: Special pawn capture of opponent's pawn that just moved two squares
- **Promotion**: Pawn reaching opposite end becomes queen

## Browser Compatibility

Works in all modern browsers:
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Opera (latest)

## Future Enhancements

Potential features to add:
- [ ] Timer/Clock functionality
- [ ] Player names customization
- [ ] Move notation export (PGN format)
- [ ] AI opponent
- [ ] Online multiplayer
- [ ] Opening book/database
- [ ] Game analysis
- [ ] Custom piece promotion choice
- [ ] Sound effects
- [ ] Themes and board customization

## License

Free to use and modify for personal and educational purposes.

## Credits

Created with ♥ for chess enthusiasts everywhere.

---

**Enjoy your game! ♟️**
