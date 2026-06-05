"use client";

import { useState, useEffect } from "react";

type BoardState = ("X" | "O" | "")[];

export default function TicTacToe() {
  const [board, setBoard] = useState<BoardState>(Array(9).fill(""));
  const [isXNext, setIsXNext] = useState<boolean>(true);
  const [scores, setScores] = useState({ x: 0, o: 0, draws: 0 });
  const [winningLine, setWinningLine] = useState<number[] | null>(null);

  const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6],             // Diagonals
  ];

  // Load scores from LocalStorage safely on client side
  useEffect(() => {
    const savedScores = localStorage.getItem("tictactoe-scores");
    if (savedScores) setScores(JSON.parse(savedScores));
  }, []);

  const checkWinner = (newBoard: BoardState) => {
    for (let condition of winningConditions) {
      const [a, b, c] = condition;
      if (newBoard[a] && newBoard[a] === newBoard[b] && newBoard[a] === newBoard[c]) {
        return { winner: newBoard[a], line: condition };
      }
    }
    return null;
  };

  const handleClick = (index: number) => {
    if (board[index] !== "" || winningLine) return;

    const newBoard = [...board];
    const currentPlayer = isXNext ? "X" : "O";
    newBoard[index] = currentPlayer;
    setBoard(newBoard);

    const result = checkWinner(newBoard);

    if (result) {
      setWinningLine(result.line);
      const newScores = {
        ...scores,
        [result.winner.toLowerCase()]: scores[result.winner.toLowerCase() as "x" | "o"] + 1,
      };
      setScores(newScores);
      localStorage.setItem("tictactoe-scores", JSON.stringify(newScores));
    } else if (!newBoard.includes("")) {
      const newScores = { ...scores, draws: scores.draws + 1 };
      setScores(newScores);
      localStorage.setItem("tictactoe-scores", JSON.stringify(newScores));
      setWinningLine([]); // Indicator for draw
    } else {
      setIsXNext(!isXNext);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(""));
    setIsXNext(true);
    setWinningLine(null);
  };

  const resetAll = () => {
    resetGame();
    const clearScores = { x: 0, o: 0, draws: 0 };
    setScores(clearScores);
    localStorage.removeItem("tictactoe-scores");
  };

  const winnerInfo = winningLine && winningLine.length > 0 ? board[winningLine[0]] : null;
  const isDraw = winningLine && winningLine.length === 0;

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 font-sans selection:bg-purple-500/30">
      {/* Glow effect background blur */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 translate-y-1/2 w-80 h-80 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-6 rounded-3xl shadow-2xl relative z-10">
        
        {/* Header Section */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-500">
            Cyber Grid
          </h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-mono">
            Autonomous Build via OpenClaw 🦀
          </p>
        </div>

        {/* Scoreboard */}
        <div className="grid grid-cols-3 gap-2 bg-slate-950/80 p-3 rounded-2xl border border-slate-800/50 mb-6 text-center font-mono text-sm">
          <div className="border-r border-slate-800/80">
            <div className="text-blue-400 font-bold">Player X</div>
            <div className="text-lg font-bold mt-0.5">{scores.x}</div>
          </div>
          <div className="border-r border-slate-800/80">
            <div className="text-slate-400">Draws</div>
            <div className="text-lg font-bold mt-0.5">{scores.draws}</div>
          </div>
          <div>
            <div className="text-pink-400 font-bold">Player O</div>
            <div className="text-lg font-bold mt-0.5">{scores.o}</div>
          </div>
        </div>

        {/* Dynamic Status bar */}
        <div className="text-center mb-6 h-8 flex items-center justify-center font-medium">
          {winnerInfo ? (
            <span className={`text-xl font-bold tracking-wide animate-bounce ${winnerInfo === "X" ? "text-blue-400" : "text-pink-400"}`}>
              🏆 Player {winnerInfo} Wins!
            </span>
          ) : isDraw ? (
            <span className="text-xl text-purple-300 font-bold tracking-wide">
              🤝 It's a Cyber Draw!
            </span>
          ) : (
            <span className="text-sm text-slate-400 flex items-center gap-2">
              Current Turn: 
              <span className={`font-black text-base px-2 py-0.5 rounded-md bg-slate-950 border ${isXNext ? "text-blue-400 border-blue-500/20" : "text-pink-400 border-pink-500/20"}`}>
                {isXNext ? "X" : "O"}
              </span>
            </span>
          )}
        </div>

        {/* The 3x3 Grid Board */}
        <div className="grid grid-cols-3 gap-3 aspect-square mb-6">
          {board.map((cell, idx) => {
            const isWinningCell = winningLine?.includes(idx);
            return (
              <button
                key={idx}
                onClick={() => handleClick(idx)}
                className={`aspect-square rounded-2xl border bg-slate-950/40 font-black text-4xl transition-all duration-300 flex items-center justify-center outline-none
                  ${cell === "" ? "border-slate-800 hover:border-purple-500/40 hover:bg-slate-900/40" : "border-slate-800/80 cursor-not-allowed"}
                  ${cell === "X" && !isWinningCell ? "text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.15)]" : ""}
                  ${cell === "O" && !isWinningCell ? "text-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.15)]" : ""}
                  ${isWinningCell && winnerInfo === "X" ? "bg-blue-500 text-slate-950 border-blue-400 shadow-[0_0_25px_rgba(59,130,246,0.6)] animate-pulse" : ""}
                  ${isWinningCell && winnerInfo === "O" ? "bg-pink-500 text-slate-950 border-pink-400 shadow-[0_0_25px_rgba(236,72,153,0.6)] animate-pulse" : ""}
                `}
              >
                {cell}
              </button>
            );
          })}
        </div>

        {/* Control Buttons */}
        <div className="flex gap-3">
          <button
            onClick={resetGame}
            className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-[0.98] font-bold rounded-xl shadow-lg shadow-purple-900/20 transition-all duration-150 text-sm tracking-wide"
          >
            Match Reset
          </button>
          <button
            onClick={resetAll}
            className="px-4 py-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 active:scale-[0.98] text-slate-400 hover:text-slate-300 rounded-xl transition-all duration-150 text-xs font-mono"
            title="Reset Board & Scores"
          >
            Clear All
          </button>
        </div>
      </div>
    </main>
  );
}