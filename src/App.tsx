import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Layout } from './components/Layout';
import { StockInput } from './components/StockInput';
import { StockResult, type PredictionData } from './components/StockResult';
import { motion, AnimatePresence } from 'framer-motion';

// Initialize Gemini
// WARNING: Putting API key here as requested for frontend-only demo.
const API_KEY = 'AIzaSyAoY5pwaxJ2D4gfV465nNeliMeUAFnwl3Y';
const genAI = new GoogleGenerativeAI(API_KEY);

function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (symbol: string) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const model = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
        // @ts-expect-error - googleSearch is supported in v1beta but types might be missing in some SDK versions
        tools: [{ googleSearch: {} }]
      });

      const prompt = `
        You are a futuristic high-frequency trading AI specialized in the INDIAN MARKET. 
        Analyze the asset "${symbol}" (Stock, Crypto, or Commodity).
        
        CRITICAL INSTRUCTIONS:
        1. USE GOOGLE SEARCH to find the EXACT CURRENT REAL-TIME PRICE of ${symbol} in INR (₹). Do not hallucinate.
        2. Market Status: Check if the market is currently OPEN or CLOSED.
        3. ALL PRICES MUST BE IN INDIAN RUPEES (₹).
        4. Treat ALL assets as if trading on Indian exchanges (NSE/BSE/MCX).
        
        Provide a JSON response with the following fields:
        {
          "symbol": "${symbol}",
          "currentPrice": "The REAL-TIME fetched price in ₹ (e.g. ₹353.75)",
          "prediction": "buy, sell, or hold",
          "confidence": number between 0 and 100,
          "targetPrice": "Projected price in near future in ₹ (based on technicals)",
          "trend": "up, down, or neutral",
          "marketType": "The exchange (e.g., NSE, MCX, CRYPTO)",
          "reasoning": "Technical analysis based on the LIVE chart data found via search. Mention volume and key levels."
        }
        Do not include markdown formatting (like \`\`\`json), just the raw JSON object.
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Basic cleanup in case Gemini keeps markdown
      const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();

      const data = JSON.parse(jsonStr);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch prediction. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col items-center w-full">
        <motion.div
          layout
          className="w-full flex flex-col items-center"
        >
          {!result && !loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center mb-12"
            >
              <h2 className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40 tracking-tighter mb-6">
                Predict the <br /> Future.
              </h2>
              <p className="text-lg text-white/50 max-w-md mx-auto">
                AI-Powered Technical Analysis & Price Targets.
              </p>
            </motion.div>
          )}

          <StockInput onSearch={handleSearch} isLoading={loading} />

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-8 text-red-400 bg-red-500/10 border border-red-500/20 px-4 py-2 rounded-lg font-mono text-sm"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <AnimatePresence>
          {result && (
            <StockResult data={result} />
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

export default App;
