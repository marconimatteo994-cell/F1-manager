import React from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';

const MainMenu = ({ onStart }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-900 via-red-800 to-red-950 relative overflow-hidden">
      {/* Background animation */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-red-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-700"></div>
      </div>
      
      <Card className="relative z-10 bg-black/40 backdrop-blur-lg border-red-500/30 p-12 text-center max-w-md mx-4">
        <div className="space-y-8">
          {/* Logo/Title */}
          <div className="space-y-4">
            <div className="text-6xl font-black text-white tracking-wider">
              F1
            </div>
            <div className="text-2xl font-bold text-red-400 tracking-wide">
              MANAGER
            </div>
            <div className="text-4xl font-bold text-white">
              2025
            </div>
          </div>
          
          {/* Subtitle */}
          <div className="text-gray-300 text-sm uppercase tracking-widest">
            Costruisci il tuo impero in Formula 1
          </div>
          
          {/* Start Button */}
          <div className="pt-8">
            <Button
              onClick={onStart}
              size="lg"
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-4 px-12 text-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-red-500/25"
            >
              START
            </Button>
          </div>
          
          {/* Version */}
          <div className="text-xs text-gray-500 pt-4">
            Versione 1.0.0 • Sviluppato per la stagione 2025
          </div>
        </div>
      </Card>
    </div>
  );
};

export default MainMenu;