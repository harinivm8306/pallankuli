import { useState, useCallback, useEffect } from 'react';

const INITIAL_SEEDS = 6;
const PITS_PER_SIDE = 7;
const TOTAL_PITS = 14;

export const usePallankuli = (initialBank = 42) => {
    const [board, setBoard] = useState(new Array(TOTAL_PITS).fill(0));
    const [deadPits, setDeadPits] = useState(new Array(TOTAL_PITS).fill(false));
    const [bank, setBank] = useState({ p1: initialBank, p2: initialBank });
    const [score, setScore] = useState({ p1: 0, p2: 0 });
    const [currentPlayer, setCurrentPlayer] = useState(1);
    const [isSowing, setIsSowing] = useState(false);
    const [round, setRound] = useState(1);
    const [message, setMessage] = useState('');
    const [gameOver, setGameOver] = useState(false);

    // Initialize Round
    const initRound = useCallback((seedsPerPit = INITIAL_SEEDS) => {
        const newBoard = new Array(TOTAL_PITS).fill(0);
        const newDeadPits = new Array(TOTAL_PITS).fill(true);

        // Calculate pits based on bank
        const p1Pits = Math.floor(bank.p1 / seedsPerPit);
        const p2Pits = Math.floor(bank.p2 / seedsPerPit);

        // Fill Player 1 pits (7-13)
        for (let i = 0; i < Math.min(p1Pits, PITS_PER_SIDE); i++) {
            newBoard[13 - i] = seedsPerPit;
            newDeadPits[13 - i] = false;
        }
        // Fill Player 2 pits (0-6)
        for (let i = 0; i < Math.min(p2Pits, PITS_PER_SIDE); i++) {
            newBoard[i] = seedsPerPit;
            newDeadPits[i] = false;
        }

        setBoard(newBoard);
        setDeadPits(newDeadPits);
        setScore({ p1: 0, p2: 0 });
        setCurrentPlayer(1);
        setIsSowing(false);
        setGameOver(false);
        setMessage(`Round ${round} - Start!`);
    }, [bank, round]);

    // Main Sowing Logic
    const handlePitClick = async (index) => {
        if (isSowing || gameOver || deadPits[index]) return;
        if (currentPlayer === 1 && (index < 7 || index > 13)) return;
        if (currentPlayer === 2 && (index >= 7 && index <= 13)) return;
        if (board[index] === 0) return;

        setIsSowing(true);
        await sowSeeds(index);
        setIsSowing(false);
    };

    const sowSeeds = async (startIndex) => {
        let currentBoard = [...board];
        let seedsInHand = currentBoard[startIndex];
        currentBoard[startIndex] = 0;
        setBoard([...currentBoard]);

        let currentIndex = startIndex;

        while (seedsInHand > 0) {
            // Find next active pit
            currentIndex = (currentIndex + 1) % TOTAL_PITS;
            while (deadPits[currentIndex]) {
                currentIndex = (currentIndex + 1) % TOTAL_PITS;
            }

            currentBoard[currentIndex]++;
            seedsInHand--;
            setBoard([...currentBoard]);

            await new Promise(r => setTimeout(r, 150));

            // Pasu Rule (4 seeds during sowing)
            if (currentBoard[currentIndex] === 4) {
                await capture(currentIndex, currentBoard);
                currentBoard = [...currentBoard]; // Refresh after capture
            }

            if (seedsInHand === 0) {
                // Find next active index
                let nextIndex = (currentIndex + 1) % TOTAL_PITS;
                while (deadPits[nextIndex]) {
                    nextIndex = (nextIndex + 1) % TOTAL_PITS;
                }

                if (currentBoard[nextIndex] > 0) {
                    // Scoop Next and Continue
                    seedsInHand = currentBoard[nextIndex];
                    currentBoard[nextIndex] = 0;
                    setBoard([...currentBoard]);
                    await new Promise(r => setTimeout(r, 400));
                } else {
                    // Empty Hole - Check for Captures

                    // 1. Capture Opposite (Mandura Rule)
                    const isOnOwnSide = (currentPlayer === 1 && nextIndex >= 7 && nextIndex <= 13) ||
                        (currentPlayer === 2 && nextIndex >= 0 && nextIndex <= 6);

                    if (isOnOwnSide) {
                        let oppositeIndex = 13 - nextIndex;
                        await capture(oppositeIndex, currentBoard);
                    }

                    // 2. Thattu Capture (Look Ahead)
                    let captureIndex = (nextIndex + 1) % TOTAL_PITS;
                    while (deadPits[captureIndex]) {
                        captureIndex = (captureIndex + 1) % TOTAL_PITS;
                    }

                    await capture(captureIndex, currentBoard);
                    switchPlayer();
                    break;
                }
            }
        }
    };

    const capture = async (index, currentBoard) => {
        const amount = currentBoard[index];
        if (amount === 0) return;

        currentBoard[index] = 0;
        setBoard([...currentBoard]);

        setScore(prev => ({
            ...prev,
            [currentPlayer === 1 ? 'p1' : 'p2']: prev[currentPlayer === 1 ? 'p1' : 'p2'] + amount
        }));

        setMessage(amount === 4 ? "Pasu! (4 Captured)" : `Captured ${amount} seeds!`);
        await new Promise(r => setTimeout(r, 500));
    };

    const switchPlayer = () => {
        setCurrentPlayer(prev => prev === 1 ? 2 : 1);
        checkRoundEnd();
    };

    const checkRoundEnd = () => {
        const p1Empty = [7, 8, 9, 10, 11, 12, 13].every(i => board[i] === 0 || deadPits[i]);
        const p2Empty = [0, 1, 2, 3, 4, 5, 6].every(i => board[i] === 0 || deadPits[i]);

        if (p1Empty || p2Empty) {
            // End Round
            let finalP1 = score.p1;
            let finalP2 = score.p2;

            // Cleanup remaining seeds
            board.forEach((val, idx) => {
                if (val > 0) {
                    if (idx < 7) finalP2 += val;
                    else finalP1 += val;
                }
            });

            setBank({ p1: finalP1, p2: finalP2 });
            setGameOver(true);
            if (finalP1 === 0 || finalP2 === 0) {
                setMessage(finalP1 > finalP2 ? "TOURNAMENT WON! 🎉" : "TOURNAMENT LOST! 👵");
            } else {
                setMessage(finalP1 > finalP2 ? "Round Over - You won! 🏆" : "Round Over - Grandma won! 👵");
            }
        }
    };

    const resetTournament = () => {
        setBank({ p1: 42, p2: 42 });
        setRound(1);
        setGameOver(false);
    };

    return {
        board, deadPits, bank, score, currentPlayer, isSowing,
        round, message, gameOver,
        handlePitClick, initRound, setRound, resetTournament
    };
};
