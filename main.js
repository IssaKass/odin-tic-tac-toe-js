const Gameboard = (function () {
	const ROWS = 3;
	const COLS = 3;
	let board = [];

	const initializeBoard = () => {
		board = Array.from({ length: ROWS }, () => Array(COLS).fill(""));
	};

	const getBoard = () => board;

	const printBoard = () => {
		board.forEach((row, i) => {
			const displayRow = row.map((cell) => (cell === "" ? " " : cell));
			console.log(` ${displayRow[0]} | ${displayRow[1]} | ${displayRow[2]} `);
			if (i < ROWS - 1) console.log("---+---+---");
		});
	};

	const placeMarker = (row, col, marker) => {
		if (board[row][col] !== "") return false;
		board[row][col] = marker;
		return true;
	};

	initializeBoard();

	return {
		getBoard,
		printBoard,
		placeMarker,
		resetBoard: initializeBoard,
	};
})();

const createPlayer = (name, marker) => ({ name, marker });

const GameController = (function () {
	let players = [];
	let currentPlayerIndex = 0;
	let gameOver = false;
	let winningCells = [];

	const initialize = (
		playerOneName = "Player 1",
		playerTwoName = "Player 2"
	) => {
		players = [
			createPlayer(playerOneName, "X"),
			createPlayer(playerTwoName, "O"),
		];
		currentPlayerIndex = 0;
		gameOver = false;
		winningCells = [];
		Gameboard.resetBoard();
	};

	const getCurrentPlayer = () => players[currentPlayerIndex];

	const switchPlayer = () => {
		currentPlayerIndex = currentPlayerIndex === 0 ? 1 : 0;
	};

	const playRound = (row, col) => {
		if (gameOver) return;

		const currentPlayer = getCurrentPlayer();

		if (!Gameboard.placeMarker(row, col, currentPlayer.marker)) return;

		// Check win
		const win = checkWinner(Gameboard.getBoard(), currentPlayer.marker);
		if (win) {
			gameOver = true;
			winningCells = win;
			return;
		}

		// Check tie
		if (checkTie(Gameboard.getBoard())) {
			gameOver = true;
			return;
		}

		switchPlayer();
	};

	const checkWinner = (board, marker) => {
		// Rows
		for (let i = 0; i < 3; i++) {
			if (board[i].every((cell) => cell === marker)) {
				return [
					[i, 0],
					[i, 1],
					[i, 2],
				];
			}

			// Columns
			for (let i = 0; i < 3; i++) {
				if (board.every((row) => row[i] === marker)) {
					return [
						[0, i],
						[1, i],
						[2, i],
					];
				}
			}

			// Diagonals
			if (
				board[0][0] === marker &&
				board[1][1] === marker &&
				board[2][2] === marker
			) {
				return [
					[0, 0],
					[1, 1],
					[2, 2],
				];
			}

			if (
				board[0][2] === marker &&
				board[1][1] === marker &&
				board[2][0] === marker
			) {
				return [
					[0, 2],
					[1, 1],
					[2, 0],
				];
			}

			return null;
		}
	};

	const checkTie = (board) => board.flat().every((cell) => cell !== "");

	const getGameStatus = () => {
		if (gameOver) {
			const winner = checkWinner(
				Gameboard.getBoard(),
				getCurrentPlayer().marker
			);
			if (winner) return `${getCurrentPlayer().name} wins!`;
			if (checkTie(Gameboard.getBoard())) return "It's a tie!";
		}
		return `${getCurrentPlayer().name}'s turn`;
	};

	const isOver = () => gameOver;

	const getWinningCells = () => winningCells;

	return {
		initialize,
		getCurrentPlayer,
		playRound,
		resetGame: initialize,
		getGameStatus,
		isOver,
		getWinningCells,
	};
})();

const DisplayController = (function () {
	const boardElement = document.getElementById("gameboard");
	const messageElement = document.getElementById("message");
	const restartButton = document.getElementById("restart");

	const renderBoard = () => {
		boardElement.innerHTML = "";
		const board = Gameboard.getBoard();
		const winningCells = GameController.getWinningCells();

		restartButton.disabled = !GameController.isOver();

		board.forEach((row, rowIndex) => {
			row.forEach((cell, colIndex) => {
				const cellElement = document.createElement("div");
				cellElement.classList.add("cell");

				if (cell !== "") {
					cellElement.classList.add(cell);
					cellElement.textContent = cell;
				}

				if (winningCells.some(([r, c]) => r === rowIndex && c === colIndex)) {
					cellElement.classList.add("winner");
				}

				cellElement.addEventListener("click", () => {
					if (GameController.isOver()) return;
					GameController.playRound(rowIndex, colIndex);

					renderBoard();
					updateMessage();
				});
				boardElement.appendChild(cellElement);
			});
		});
	};

	const updateMessage = () => {
		messageElement.textContent = GameController.getGameStatus();
	};

	restartButton.addEventListener("click", () => {
		GameController.resetGame("Player X", "Player O");
		renderBoard();
		updateMessage();
	});

	return { renderBoard, updateMessage };
})();

GameController.initialize("Player X", "Player O");
DisplayController.renderBoard();
DisplayController.updateMessage();
