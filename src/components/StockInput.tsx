import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface StockInputProps {
    onSearch: (symbol: string) => void;
    isLoading: boolean;
}

export const StockInput = ({ onSearch, isLoading }: StockInputProps) => {
    const [value, setValue] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (value.trim()) {
            onSearch(value.trim().toUpperCase());
        }
    };

    return (
        <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onSubmit={handleSubmit}
            className="w-full max-w-lg mx-auto relative group"
        >
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-purple-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-50" />

            <div className="relative flex items-center bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl transition-all duration-300 focus-within:border-emerald-500/50 focus-within:bg-black/60 focus-within:scale-[1.02]">
                <Search className="w-5 h-5 text-white/40 ml-4" />
                <input
                    type="text"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="Enter stock symbol"
                    className="flex-1 bg-transparent border-none outline-none text-white px-4 py-3 font-mono placeholder:text-white/20 text-lg"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={!value || isLoading}
                    className={cn(
                        "p-3 rounded-xl transition-all duration-300 flex items-center justify-center",
                        value ? "bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]" : "bg-white/5 text-white/20 cursor-not-allowed"
                    )}
                >
                    {isLoading ? (
                        <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    ) : (
                        <ArrowRight className="w-5 h-5" />
                    )}
                </button>
            </div>

            <div className="flex justify-center gap-4 mt-6">
                {['RELIANCE', 'TATASTEEL', 'BTC', 'GOLD'].map((ticker) => (
                    <button
                        key={ticker}
                        type="button"
                        onClick={() => onSearch(ticker)}
                        className="text-xs font-mono text-emerald-500/60 hover:text-emerald-400 hover:underline transition-colors cursor-pointer"
                    >
                        {ticker}
                    </button>
                ))}
            </div>
        </motion.form>
    );
};
