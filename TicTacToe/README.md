## TicTacToe Web (Flask)

Run a browser-based TicTacToe that uses the existing Python minimax logic (algorithm unchanged).

### Setup
1. Create a virtual environment (optional but recommended)
```
python -m venv .venv
.venv\Scripts\activate
```

2. Install dependencies
```
pip install -r requirements.txt
```

3. Start the server
```
python app.py
```

4. Open the app

Visit `http://127.0.0.1:5000/` in your browser.

### Notes
- The existing `tictactoe.py` logic is used as-is and not modified.
- The AI endpoint is exposed at `/api/ai_move` and expects JSON like:
```json
{ "board": [["X", null, null], [null, null, null], [null, null, null]] }
```



