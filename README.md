# ♔ Chess Game with AI ♚

A fully functional chess game with an intelligent AI opponent built using HTML, CSS, and JavaScript.

## 🎮 Features

### Complete Chess Rules
- ✅ All standard chess piece movements (Pawn, Rook, Knight, Bishop, Queen, King)
- ✅ **Choose your color: White (hollow ♔) or Black (filled ♚)**
- ✅ **Your pieces change to match your selection!**
- ✅ You always play from the bottom (board doesn't flip)
- ✅ White moves first (standard chess rule)
- ✅ Special moves: Castling (kingside & queenside)
- ✅ Special moves: En passant
- ✅ Pawn promotion with piece selection (matches your color)
- ✅ Check and checkmate detection
- ✅ Stalemate detection
- ✅ Move validation (can't move into check)

### AI Opponent
- 🤖 Intelligent AI using Minimax algorithm with Alpha-Beta pruning
- ⚡ **Fast response time: 2-3 seconds maximum**
- 📊 Position evaluation with piece-square tables
- 🎯 Three difficulty levels:
  - **Easy**: Quick moves, good for beginners (depth: 2)
  - **Medium**: Challenging for intermediate players (depth: 3)
  - **Hard**: Very challenging, thinks deeper (depth: 4)

### Game Features
- 🎨 Beautiful, responsive design
- 📱 **Fully responsive controls - works perfectly on mobile, tablet, and desktop**
- 🖱️ Click or drag-and-drop to move pieces
- 📝 Move history with chess notation
- 🎯 Hint system to suggest best moves
- ↩️ Undo move functionality
- 🔄 Choose to play as White or Black
- 📊 Captured pieces display
- ⚡ Real-time check highlighting
- 💡 Valid move indicators
- 👆 Touch-friendly on mobile devices (44px minimum touch targets)

## 🚀 How to Run

### Method 1: Visual Studio Code (Recommended)

1. **Extract the ZIP file**
   ```
   Right-click on ChessGame.zip → Extract All
   ```

2. **Open in Visual Studio Code**
   - Open Visual Studio Code
   - Go to File → Open Folder
   - Select the `ChessGame` folder

3. **Install Live Server Extension** (if not already installed)
   - Click on Extensions icon in VS Code (or press Ctrl+Shift+X)
   - Search for "Live Server" by Ritwick Dey
   - Click Install

4. **Run the Game**
   - Right-click on `index.html`
   - Select "Open with Live Server"
   - The game will open in your default browser

### Method 2: Direct Browser Open

1. **Extract the ZIP file**
2. **Navigate to the ChessGame folder**
3. **Double-click on `index.html`**
   - The game will open in your default browser

### Method 3: Any Web Server

You can serve the files using any web server:
- Python: `python -m http.server 8000`
- Node.js: `npx http-server`
- Or any other local web server

## 🎯 How to Play

### Starting a Game

1. **Choose Your Color**:
   - Select **White** to get hollow pieces (♔♕♖) and move first
   - Select **Black** to get filled pieces (♚♛♜) and move second
   - Your pieces will actually BE the color you chose!
   - You always play from the bottom (board doesn't flip)

2. **Choose Your Settings**:
   - Select AI difficulty (Easy, Medium, or Hard)
   - Click "New Game"

3. **Making Moves**:
   - **Click Method**: Click a piece to select it, then click the destination square
   - **Drag Method**: Drag a piece to its destination square
   - Valid moves will be highlighted (green dots for empty squares, red borders for captures)

3. **Special Moves**:
   - **Castling**: Move your king two squares toward the rook
   - **En Passant**: Available when opponent's pawn moves two squares forward
   - **Promotion**: Choose your piece when a pawn reaches the opposite end

### Game Controls

- **New Game**: Start a fresh game with current settings
- **Undo Move**: Take back your last move (and the AI's response)
- **Hint**: Shows the AI's recommended move (highlighted in gold for 3 seconds)

### Understanding the Display

- **Green highlight**: Square is selected
- **Green dots**: Valid empty squares
- **Red border**: Valid capture move
- **Yellow highlight**: Last move made
- **Red pulsing**: King is in check
- **Gold border**: Hint move (when hint button is clicked)

## 📁 Project Structure

```
ChessGame/
├── index.html          # Main HTML file
├── styles.css          # All styling and animations
├── chess.js            # Chess game logic and rules
├── ai.js              # AI opponent with minimax algorithm
├── main.js            # UI controller and game flow
└── README.md          # This file
```

## 🎓 Technical Details

### Chess Engine (`chess.js`)

- **Board Representation**: 8x8 array
- **Move Generation**: Validates all legal moves
- **Check Detection**: Scans for attacks on king
- **Checkmate Detection**: Tests all possible moves
- **Special Rules**: Handles castling, en passant, promotion

### AI Engine (`ai.js`)

- **Algorithm**: Minimax with Alpha-Beta pruning
- **Time Limit**: Maximum 2.5 seconds per move
- **Move Ordering**: Prioritizes captures and center control for faster pruning
- **Evaluation Function**:
  - Material value (pieces)
  - Piece-square tables (positional play)
  - Center control
  - King safety
  - Mobility
- **Search Depth**:
  - Easy: 2 ply (1 move ahead) - instant moves
  - Medium: 3 ply (1.5 moves ahead) - 1-2 seconds
  - Hard: 4 ply (2 moves ahead) - 2-3 seconds

### Piece Values

- Pawn: 100
- Knight: 320
- Bishop: 330
- Rook: 500
- Queen: 900
- King: 20,000 (invaluable)

## 🎨 Customization

### Changing Board Colors

Edit `styles.css`:

```css
.square.light {
    background-color: #f0d9b5; /* Light squares */
}

.square.dark {
    background-color: #b58863; /* Dark squares */
}
```

### Adjusting AI Difficulty

In `ai.js`, modify the `setDifficulty` method:

```javascript
setDifficulty(level) {
    this.difficulty = level;
    this.maxDepth = level * 2; // Increase for harder AI
}
```

### Changing Piece Symbols

The game uses Unicode chess symbols. If needed, edit the `initializeBoard` method in `chess.js`.

## 🐛 Troubleshooting

### Game Won't Load
- Make sure all files are in the same folder
- Check browser console for errors (F12)
- Try a different browser (Chrome, Firefox, Edge)

### AI Response Time
- **Easy**: Instant to 1 second
- **Medium**: 1-2 seconds  
- **Hard**: 2-3 seconds maximum
- All levels have a hard time limit of 2.5 seconds

### Pieces Won't Move
- Ensure it's your turn
- Check if the move is legal (not moving into check)
- Try refreshing the page

## 📱 Browser Compatibility

- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Edge
- ✅ Safari
- ✅ Mobile browsers (responsive design)

## 🎯 Tips for Playing

1. **Control the Center**: Occupy central squares early
2. **Develop Pieces**: Get knights and bishops out early
3. **Protect Your King**: Castle early for safety
4. **Think Ahead**: Try to anticipate the AI's responses
5. **Use Hints Wisely**: Learn from the AI's suggestions
6. **Practice**: Start on Easy, then increase difficulty

## 🔮 Future Enhancements (Optional)

Possible improvements you could add:

- Save/load games
- Time controls
- Online multiplayer
- Opening book
- Endgame tablebase
- Move animation
- Sound effects
- Dark mode
- Game analysis
- PGN export

## 📄 License

This project is free to use, modify, and distribute.

## 🙏 Credits

- Chess piece Unicode symbols
- Minimax algorithm with Alpha-Beta pruning
- Piece-square tables based on chess programming principles

---

**Enjoy your chess game!** ♔♕♖♗♘♙

For questions or issues, check the browser console (F12) for error messages.
