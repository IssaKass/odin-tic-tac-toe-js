// ====================== Gameboard Module ======================
const Gameboard = (function () {
	const ROWS = 3;
	const COLS = 3;
	let board = [];

	const initializeBoard = () => {
		board = Array.from({ length: ROWS }, () => Array(COLS).fill(""));
	};

	const getBoard = () => board;

	const placeMarker = (row, col, marker) => {
		if (board[row][col] !== "") return false;
		board[row][col] = marker;
		return true;
	};

	initializeBoard();

	return { getBoard, placeMarker, resetBoard: initializeBoard };
})();

// ====================== Gameboard Module ======================
const createPlayer = (name, marker) => ({ name, marker });

// ====================== Game Controller ======================
const GameController = (function () {
	let players = [];
	let currentPlayerIndex = 0;
	let gameOver = false;
	let winningCells = [];

	const initialize = (playerOneName, playerTwoName) => {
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
		// Rows & Columns
		for (let i = 0; i < 3; i++) {
			if (board[i].every((cell) => cell === marker))
				return [
					[i, 0],
					[i, 1],
					[i, 2],
				];
			if (board.every((row) => row[i] === marker))
				return [
					[0, i],
					[1, i],
					[2, i],
				];
		}

		// Diagonals
		if (
			board[0][0] === marker &&
			board[1][1] === marker &&
			board[2][2] === marker
		)
			return [
				[0, 0],
				[1, 1],
				[2, 2],
			];
		if (
			board[0][2] === marker &&
			board[1][1] === marker &&
			board[2][0] === marker
		)
			return [
				[0, 2],
				[1, 1],
				[2, 0],
			];

		return null;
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

// ====================== Display Controller ======================
const DisplayController = (function () {
	const boardElement = document.getElementById("gameboard");
	const messageElement = document.getElementById("message");
	const startGameButton = document.getElementById("start-game");
	const restartButton = document.getElementById("restart");
	const formModal = document.getElementById("form-modal");
	const closeModalButton = document.getElementById("close-modal");
	const submitButton = document.getElementById("submit-form");

	let currentPlayerNames = { playerX: "Player X", playerO: "Player O" };

	// Initially disable board
	boardElement.classList.add("inactive");
	restartButton.disabled = true;

	const renderBoard = () => {
		boardElement.innerHTML = "";
		const board = Gameboard.getBoard();
		const winningCells = GameController.getWinningCells();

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
					if (
						GameController.isOver() ||
						boardElement.classList.contains("inactive")
					)
						return;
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
		GameController.resetGame(
			currentPlayerNames.playerX,
			currentPlayerNames.playerO
		);
		renderBoard();
		updateMessage();
	});

	startGameButton.addEventListener("click", () => formModal.showModal());
	closeModalButton.addEventListener("click", () => formModal.close());

	submitButton.addEventListener("click", (e) => {
		e.preventDefault();

		const playerX = document.getElementById("x").value || "Player X";
		const playerO = document.getElementById("o").value || "Player O";

		currentPlayerNames.playerX = playerX;
		currentPlayerNames.playerO = playerO;

		GameController.initialize(playerX, playerO);

		formModal.close();

		boardElement.classList.remove("inactive");
		restartButton.disabled = false;

		DisplayController.renderBoard();
		DisplayController.updateMessage();
	});

	return { renderBoard, updateMessage };
})();

// ====================== Initial Render ======================
DisplayController.renderBoard();
DisplayController.updateMessage();
