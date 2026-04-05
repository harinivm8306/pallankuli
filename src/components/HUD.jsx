import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Brain } from 'lucide-react';

export const PlayerPanel = ({ name, icon, score, bank, active, side }) => (
    <motion.div
        className={`player-panel ${active ? 'active' : ''} ${side}`}
        animate={{ scale: active ? 1.05 : 1, y: active ? -5 : 0 }}
    >
        <div className="player-info">
            <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {icon ? icon : (name.includes('Grandma') ? <Brain size={18} /> : <User size={18} />)}
                    <span className="player-name">{name}</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#bcaaa4', marginTop: 4 }}>
                    Bank: {bank} seeds
                </div>
            </div>
            <div className="player-score">{score}</div>
        </div>
    </motion.div>
);

export const GameMessage = ({ message }) => (
    <div className="message-box">
        <AnimatePresence mode="wait">
            <motion.div
                key={message}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="game-message"
            >
                {message || "Choose a pit to start sowing..."}
            </motion.div>
        </AnimatePresence>
    </div>
);

export const AIThinking = ({ visible }) => (
    <motion.div
        className={`thinking ${visible ? 'active' : ''}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: visible ? 1 : 0 }}
    >
        Grandma is planning her next move...
    </motion.div>
);
