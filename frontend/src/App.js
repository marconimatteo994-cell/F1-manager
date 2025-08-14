import React, { useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainMenu from './components/MainMenu';
import TeamCreation from './components/TeamCreation';
import Dashboard from './components/Dashboard';
import WeekendView from './components/WeekendView';
import RaceView from './components/RaceView';

function App() {
  const [gameState, setGameState] = useState({
    screen: 'menu', // menu, create-team, dashboard, weekend, race
    playerTeam: null,
    currentRound: 1,
    currentSession: null,
    budget: 120000000
  });

  const navigateToScreen = (screen, data = {}) => {
    setGameState(prev => ({
      ...prev,
      screen,
      ...data
    }));
  };

  const renderCurrentScreen = () => {
    switch (gameState.screen) {
      case 'menu':
        return <MainMenu onStart={() => navigateToScreen('create-team')} />;
      
      case 'create-team':
        return (
          <TeamCreation 
            onTeamCreated={(teamData) => 
              navigateToScreen('dashboard', { playerTeam: teamData, budget: teamData.remainingBudget })
            }
            initialBudget={gameState.budget}
          />
        );
      
      case 'dashboard':
        return (
          <Dashboard 
            gameState={gameState}
            onNavigateToWeekend={() => navigateToScreen('weekend')}
            onNavigateToRace={() => navigateToScreen('race')}
          />
        );
      
      case 'weekend':
        return (
          <WeekendView 
            gameState={gameState}
            onBackToDashboard={() => navigateToScreen('dashboard')}
            onNavigateToRace={() => navigateToScreen('race')}
          />
        );
      
      case 'race':
        return (
          <RaceView 
            gameState={gameState}
            onRaceComplete={() => navigateToScreen('dashboard', { currentRound: gameState.currentRound + 1 })}
          />
        );
      
      default:
        return <MainMenu onStart={() => navigateToScreen('create-team')} />;
    }
  };

  return (
    <div className="App min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <BrowserRouter>
        <Routes>
          <Route 
            path="/*" 
            element={renderCurrentScreen()} 
          />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;