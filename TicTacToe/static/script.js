const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const roleButtons = Array.from(document.querySelectorAll('.seg'));
const aboutLink = document.getElementById('aboutLink');
const backBtn = document.getElementById('backBtn');
const gamePanel = document.getElementById('game-panel');
const aboutPanel = document.getElementById('about-panel');

let playerRole = 'X';
let board = [
	[null, null, null],
	[null, null, null],
	[null, null, null]
];

function renderBoard() {
	boardEl.innerHTML = '';
	for (let i = 0; i < 3; i++) {
		for (let j = 0; j < 3; j++) {
			const cell = document.createElement('button');
			cell.className = 'cell';
			cell.dataset.row = i;
			cell.dataset.col = j;
			cell.textContent = board[i][j] || '';
			cell.addEventListener('click', onCellClick);
			
			// Add animation delay based on position
			const delay = (i * 3 + j) * 50;
			cell.style.animationDelay = `${delay}ms`;
			cell.classList.add('cell-appear');
			
			boardEl.appendChild(cell);
		}
	}
}

function nextPlayer(b) {
	const flat = b.flat();
	const x = flat.filter(v => v === 'X').length;
	const o = flat.filter(v => v === 'O').length;
	return x === o ? 'X' : 'O';
}

function isTerminal(b) {
	return winner(b) !== null || b.flat().every(c => c !== null);
}

function winner(b) {
	for (let r = 0; r < 3; r++) {
		if (b[r][0] && b[r][0] === b[r][1] && b[r][1] === b[r][2]) return b[r][0];
	}
	for (let c = 0; c < 3; c++) {
		if (b[0][c] && b[0][c] === b[1][c] && b[1][c] === b[2][c]) return b[0][c];
	}
	if (b[1][1] && ((b[1][1] === b[0][0] && b[1][1] === b[2][2]) || (b[1][1] === b[0][2] && b[1][1] === b[2][0]))) return b[1][1];
	return null;
}

function setStatus() {
	const w = winner(board);
	if (w) {
		statusEl.textContent = `Game Over: ${w} wins`;
		statusEl.classList.add('status-highlight');
		setBoardEnabled(false);
		
		// Highlight winning cells
		highlightWinningCells(w);
		return true;
	}
	if (isTerminal(board)) {
		statusEl.textContent = 'Game Over: Tie';
		statusEl.classList.add('status-highlight');
		setBoardEnabled(false);
		return true;
	}
	if (nextPlayer(board) === playerRole) {
		statusEl.textContent = `Your turn (${playerRole})`;
		statusEl.classList.remove('status-highlight');
		setBoardEnabled(true);
	} else {
		statusEl.textContent = 'Computer thinking…';
		statusEl.classList.remove('status-highlight');
		setBoardEnabled(false);
	}
	return false;
}

function highlightWinningCells(winningPlayer) {
	// Find winning cells
	const cells = Array.from(boardEl.children);
	
	// Check rows
	for (let r = 0; r < 3; r++) {
		if (board[r][0] === winningPlayer && board[r][1] === winningPlayer && board[r][2] === winningPlayer) {
			for (let c = 0; c < 3; c++) {
				const index = r * 3 + c;
				cells[index].classList.add('winning-cell');
			}
			return;
		}
	}
	
	// Check columns
	for (let c = 0; c < 3; c++) {
		if (board[0][c] === winningPlayer && board[1][c] === winningPlayer && board[2][c] === winningPlayer) {
			for (let r = 0; r < 3; r++) {
				const index = r * 3 + c;
				cells[index].classList.add('winning-cell');
			}
			return;
		}
	}
	
	// Check diagonals
	if (board[1][1] === winningPlayer) {
		if (board[0][0] === winningPlayer && board[2][2] === winningPlayer) {
			cells[0].classList.add('winning-cell');
			cells[4].classList.add('winning-cell');
			cells[8].classList.add('winning-cell');
			return;
		}
		if (board[0][2] === winningPlayer && board[2][0] === winningPlayer) {
			cells[2].classList.add('winning-cell');
			cells[4].classList.add('winning-cell');
			cells[6].classList.add('winning-cell');
			return;
		}
	}
}

function setBoardEnabled(enabled) {
	Array.from(boardEl.children).forEach(cell => {
		if (!enabled) cell.classList.add('disabled');
		else cell.classList.remove('disabled');
		cell.disabled = !enabled;
	});
}

async function onCellClick(e) {
	const cell = e.currentTarget;
	const i = Number(cell.dataset.row);
	const j = Number(cell.dataset.col);

	if (board[i][j] !== null) return;
	if (nextPlayer(board) !== playerRole) return;

	// Add animation class before updating
	cell.classList.add('cell-pop');
	
	// Update board after a small delay for animation
	setTimeout(() => {
		board[i][j] = playerRole;
		renderBoard();
		if (setStatus()) return;

		// Delay AI turn for better UX
		setTimeout(() => {
			aiTurn();
		}, 300);
	}, 150);
}

async function aiTurn() {
	setStatus();
	try {
		const res = await fetch('/api/ai_move', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ board })
		});
		const data = await res.json();
		if (data && data.board) {
			board = data.board;
		}
	} catch (e) {
		console.error(e);
	}
	renderBoard();
	setStatus();
}

function resetGame() {
	// Add fade-out animation to current board
	Array.from(boardEl.children).forEach(cell => {
		cell.classList.add('cell-fade-out');
	});
	
	// Reset after animation
	setTimeout(() => {
		board = [
			[null, null, null],
			[null, null, null],
			[null, null, null]
		];
		renderBoard();
		statusEl.classList.remove('status-highlight');
		const needAIToStart = playerRole === 'O';
		if (!setStatus() && needAIToStart) {
			// Delay AI turn for better UX
			setTimeout(() => {
				aiTurn();
			}, 500);
		}
	}, 300);
}

roleButtons.forEach(btn => {
	btn.addEventListener('click', () => {
		roleButtons.forEach(b => b.classList.remove('selected'));
		btn.classList.add('selected');
		playerRole = btn.dataset.role;
		resetGame();
	});
});

resetBtn.addEventListener('click', resetGame);

// About panel toggle functionality
aboutLink.addEventListener('click', (e) => {
    e.preventDefault();
    gamePanel.style.display = 'none';
    aboutPanel.style.display = 'block';
});

backBtn.addEventListener('click', () => {
    aboutPanel.style.display = 'none';
    gamePanel.style.display = 'block';
});

renderBoard();
resetGame();



