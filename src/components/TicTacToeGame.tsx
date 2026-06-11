import React, { useState, useEffect } from 'react';
import { X, Circle } from 'lucide-react';

interface TicTacToeProps {
  onClose: () => void;
  aiMove: number | null;
  sendClientEvent: (msg: string) => void;
}

export default function TicTacToe({ onClose, aiMove, sendClientEvent }: TicTacToeProps) {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState<boolean>(true); // User goes first
  const [winner, setWinner] = useState<string | null>(null);

  // Check board state
  useEffect(() => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    let won = false;
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        setWinner(board[a] === 'X' ? 'Player (X)' : 'Myraa (O)');
        won = true;
        break;
      }
    }
    if (!won && !board.includes(null)) {
      setWinner('Draw');
    }
  }, [board]);

  // Handle AI move
  useEffect(() => {
    if (aiMove !== null && !isPlayerTurn && !winner) {
      if (board[aiMove] === null) {
        setBoard(prev => {
          const newBoard = [...prev];
          newBoard[aiMove] = 'O';
          return newBoard;
        });
        setIsPlayerTurn(true);
      } else {
         // AI made an invalid move? Tell it.
         sendClientEvent(`Myraa, you tried to move to position ${aiMove}, but it's already taken! Please make a valid move using makeTicTacToeMove.`);
      }
    }
  }, [aiMove]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCellClick = (index: number) => {
    if (!isPlayerTurn || board[index] || winner) return;

    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);
    setIsPlayerTurn(false);
    
    // Notify Myraa
    sendClientEvent(`I placed my X at position ${index}. The current board is ${newBoard.map((c, i) => c ? c : i).join(',')}. Now it is your turn. Please use makeTicTacToeMove to place your O.`);
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setWinner(null);
    sendClientEvent("I reset the Tic-Tac-Toe board. The game has restarted. I will play as X and go first.");
  };

  return (
    <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl shadow-xl flex flex-col items-center max-w-sm w-full font-sans animate-in fade-in zoom-in duration-300">
      <div className="flex justify-between items-center w-full mb-4">
        <h3 className="text-xl font-bold tracking-wider text-slate-100 uppercase">Tic-Tac-Toe</h3>
        <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors">
          <X size={20} />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 w-full mb-6">
        {board.map((cell, index) => (
          <button
            key={index}
            className={`h-24 bg-slate-800 rounded-lg flex items-center justify-center text-4xl transition-colors border ${cell ? 'border-slate-700' : 'border-transparent cursor-pointer hover:bg-slate-700'} focus:outline-none`}
            onClick={() => handleCellClick(index)}
            disabled={!isPlayerTurn || cell !== null || winner !== null}
          >
            {cell === 'X' && <X size={48} className="text-purple-400" />}
            {cell === 'O' && <Circle size={48} className="text-pink-400" />}
          </button>
        ))}
      </div>

      <div className="h-8 mb-4 flex items-center justify-center font-medium">
        {winner ? (
            <span className={winner === 'Draw' ? 'text-slate-400' : 'text-emerald-400'}>
              {winner === 'Draw' ? "It's a Draw!" : `${winner} wins!`}
            </span>
        ) : (
            <span className={isPlayerTurn ? 'text-purple-400' : 'text-pink-400 animate-pulse'}>
              {isPlayerTurn ? "Your turn (X)" : "Myraa is thinking... (O)"}
            </span>
        )}
      </div>

      <button onClick={resetGame} className="w-full py-3 rounded-xl uppercase tracking-widest text-xs font-bold border border-slate-700 hover:bg-slate-800 text-slate-300 transition-colors">
        Restart Game
      </button>
    </div>
  );
}
