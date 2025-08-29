from flask import Flask, render_template, request, jsonify
import tictactoe as ttt


app = Flask(__name__, static_folder="static", template_folder="templates")


def _is_valid_board(board):
	"""Light validation for a 3x3 board with values X, O, or None."""
	if not isinstance(board, list) or len(board) != 3:
		return False
	for row in board:
		if not isinstance(row, list) or len(row) != 3:
			return False
		for cell in row:
			if cell not in (ttt.X, ttt.O, None):
				return False
	return True


@app.route("/")
def index():
	return render_template("index.html")


@app.post("/api/ai_move")
def ai_move():
	data = request.get_json(silent=True) or {}
	board = data.get("board")
	if not _is_valid_board(board):
		return jsonify({"error": "Invalid board format."}), 400

	# If game is already over, just echo current status
	if ttt.terminal(board):
		return jsonify({
			"move": None,
			"board": board,
			"winner": ttt.winner(board),
			"terminal": True,
			"nextPlayer": None
		})

	move = ttt.minimax(board)
	if move is None:
		new_board = board
	else:
		new_board = ttt.result(board, tuple(move))

	return jsonify({
		"move": move,
		"board": new_board,
		"winner": ttt.winner(new_board),
		"terminal": ttt.terminal(new_board),
		"nextPlayer": None if ttt.terminal(new_board) else ttt.player(new_board)
	})


if __name__ == "__main__":
	# Run with: python app.py
	app.run(host="0.0.0.0", port=5000, debug=True)



