import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Info, User, Brain } from 'lucide-react';
import { usePallankuli } from './hooks/usePallankuli';
import { Pit, Seeds } from './components/BoardComponents';
import { PlayerPanel, GameMessage, AIThinking } from './components/HUD';
import './App.css';

const App = () => {
  const {
    board, deadPits, bank, score, currentPlayer, isSowing,
    round, message, gameOver,
    handlePitClick, initRound, setRound, resetTournament
  } = usePallankuli();

  const [showTutorial, setShowTutorial] = useState(false);
  const [showRoundModal, setShowRoundModal] = useState(false);

  useEffect(() => {
    initRound();
  }, []);

  useEffect(() => {
    if (gameOver) setShowRoundModal(true);
  }, [gameOver]);

  // Grandma AI Logic
  useEffect(() => {
    if (currentPlayer === 2 && !isSowing && !gameOver) {
      const timer = setTimeout(() => {
        const aiMoves = [0, 1, 2, 3, 4, 5, 6].filter(i => board[i] > 0 && !deadPits[i]);
        if (aiMoves.length > 0) {
          const move = aiMoves[Math.floor(Math.random() * aiMoves.length)];
          handlePitClick(move);
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [currentPlayer, isSowing, gameOver, board, deadPits]);

  const handleNextRound = () => {
    setRound(prev => prev + 1);
    setShowRoundModal(false);
    initRound();
  };

  const handleFullReset = () => {
    resetTournament();
    setShowRoundModal(false);
    window.location.reload();
  }

  return (
    <div className="app-container">
      <div className="kolam-overlay" />
      <header>
        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          பல்லாங்குழி
        </motion.h1>
        <p className="subtitle">Ancient Tamil Strategic Tournament</p>
      </header>

      <div className="game-layout">
        <div className="hud-top">
          <PlayerPanel
            name="You" score={score.p1} bank={bank.p1} active={currentPlayer === 1} side="p1"
          />
          <PlayerPanel
            name="Grandm (AI)" icon={<Brain size={18} />} score={score.p2} bank={bank.p2} active={currentPlayer === 2} side="p2"
          />
        </div>

        <div className="board-container">
          <AIThinking visible={currentPlayer === 2 && isSowing} />

          <div className="board-row">
            {board.slice(0, 7).map((count, i) => (
              <Pit
                key={i} index={i} count={count} dead={deadPits[i]}
                isCurrent={currentPlayer === 2} onClick={handlePitClick}
              />
            ))}
          </div>

          <div className="board-row">
            {board.slice(7, 14).reverse().map((count, i) => {
              const actualIdx = 13 - i;
              return (
                <Pit
                  key={actualIdx} index={actualIdx} count={count} dead={deadPits[actualIdx]}
                  isCurrent={currentPlayer === 1} onClick={handlePitClick}
                />
              );
            })}
          </div>

          <div className="kottu kottu-p1">
            <Seeds count={Math.min(score.p1, 60)} container="kottu" />
          </div>
          <div className="kottu kottu-p2">
            <Seeds count={Math.min(score.p2, 60)} container="kottu" />
          </div>
        </div>

        <div className="dashboard">
          <div className="stat-card">
            <div className="stat-label">Round</div>
            <div className="stat-value">{round}</div>
          </div>
          <GameMessage message={message} />
        </div>

        <div className="controls">
          <button className="btn-secondary" onClick={() => setShowTutorial(true)}>
            <Info size={18} style={{ marginRight: 8 }} /> Wisdom Guide
          </button>
          <button className="btn-secondary" onClick={() => window.location.reload()}>
            <RefreshCw size={18} style={{ marginRight: 8 }} /> Restart
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showRoundModal && (
          <div className="modal-overlay">
            <motion.div
              className="modal-content"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
            >
              <h2>{message}</h2>
              <p>Round {round} stats:<br />You Bank: {bank.p1} | Grandma Bank: {bank.p2}</p>
              <button className="btn-primary" onClick={handleNextRound}>
                {bank.p1 === 0 || bank.p2 === 0 ? "Tournament Over!" : `Start Round ${round + 1}`}
              </button>
            </motion.div>
          </div>
        )}

        {showTutorial && (
          <div className="modal-overlay" onClick={() => setShowTutorial(false)}>
            <motion.div className="modal-content" initial={{ scale: 0.9 }}>
              <h2>Regional Traditions</h2>
              <p style={{ textAlign: 'left', fontSize: '0.9rem' }}>
                - **Sowing**: Distribute seeds counter-clockwise. <br />
                - **The Loop**: Land in a full pit, scoop it, keep going. <br />
                - **Thattu**: Land followed by empty? Capture the next! <br />
                - **Tournament**: Lose seeds, lose pits. Surrender none!
              </p>
              <button className="btn-primary" onClick={() => setShowTutorial(false)}>End Guide</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
