import React from 'react';
import { motion } from 'framer-motion';

export const Seeds = ({ count, container = 'pit' }) => {
    const seeds = Array.from({ length: count });
    return (
        <>
            {seeds.map((_, i) => {
                const angle = (i / Math.max(count, 1)) * Math.PI * 2 + (i * 0.1);
                const radius = container === 'pit' ? Math.min(i * 1.5, 25) : Math.min(i * 1.2, 40);
                return (
                    <motion.div
                        key={i}
                        className="seed"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{
                            scale: 1,
                            opacity: 1,
                            left: `calc(50% + ${Math.cos(angle) * radius}px - 7px)`,
                            top: `calc(50% + ${Math.sin(angle) * radius}px - 7px)`,
                            transform: `rotate(${i * 15}deg)`
                        }}
                        transition={{ type: 'spring', damping: 10, stiffness: 100 }}
                    />
                );
            })}
        </>
    );
};

export const Pit = ({ index, count, dead, onClick, isCurrent }) => (
    <motion.div
        className={`pit ${dead ? 'dead' : ''} ${isCurrent && count > 0 ? 'active-turn' : ''}`}
        whileHover={!dead && count > 0 ? { scale: 1.15, rotate: 2 } : {}}
        onClick={() => onClick(index)}
    >
        <Seeds count={count} />
        {count > 0 && (
            <motion.span
                className="seed-count-badge"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
            >
                {count}
            </motion.span>
        )}
    </motion.div>
);
