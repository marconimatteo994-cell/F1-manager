import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { F1_CIRCUITS_2025, F1_DRIVERS_2024 } from '../data/mock';

const WeekendView = ({ gameState, onBackToDashboard, onNavigateToRace }) => {
  const [currentSession, setCurrentSession] = useState('fp1'); // fp1, fp2, fp3, q1, q2, q3, race
  const [sessionResults, setSessionResults] = useState({});
  const [isSessionRunning, setIsSessionRunning] = useState(false);
  const [sessionProgress, setSessionProgress] = useState(0);

  const currentCircuit = F1_CIRCUITS_2025[gameState.currentRound - 1] || F1_CIRCUITS_2025[0];
  const isSprintWeekend = [2, 5, 8, 11, 14, 17, 20, 23].includes(gameState.currentRound);

  const sessions = isSprintWeekend 
    ? [
        { id: 'fp1', name: 'Prove Libere 1', duration: 90 },
        { id: 'sprint-shootout', name: 'Sprint Shootout', duration: 60 },
        { id: 'sprint', name: 'Sprint', duration: 30 },
        { id: 'fp2', name: 'Prove Libere 2', duration: 90 },
        { id: 'q1', name: 'Qualifiche Q1', duration: 18 },
        { id: 'q2', name: 'Qualifiche Q2', duration: 15 },
        { id: 'q3', name: 'Qualifiche Q3', duration: 12 },
        { id: 'race', name: 'Gara', duration: currentCircuit.laps }
      ]
    : [
        { id: 'fp1', name: 'Prove Libere 1', duration: 90 },
        { id: 'fp2', name: 'Prove Libere 2', duration: 90 },
        { id: 'fp3', name: 'Prove Libere 3', duration: 60 },
        { id: 'q1', name: 'Qualifiche Q1', duration: 18 },
        { id: 'q2', name: 'Qualifiche Q2', duration: 15 },
        { id: 'q3', name: 'Qualifiche Q3', duration: 12 },
        { id: 'race', name: 'Gara', duration: currentCircuit.laps }
      ];

  const runSession = async (sessionId) => {
    setIsSessionRunning(true);
    setSessionProgress(0);
    
    // Simula progressione sessione
    for (let i = 0; i <= 100; i += 10) {
      setSessionProgress(i);
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    // Genera risultati mock
    const results = generateSessionResults(sessionId);
    setSessionResults(prev => ({ ...prev, [sessionId]: results }));
    setIsSessionRunning(false);
  };

  const generateSessionResults = (sessionId) => {
    const drivers = [...F1_DRIVERS_2024].sort(() => Math.random() - 0.5);
    
    return drivers.map((driver, index) => {
      const baseTime = 90000 + Math.random() * 5000; // Tempo base in ms
      const lapTime = baseTime + (index * 100) + Math.random() * 500;
      
      return {
        position: index + 1,
        driver: driver.name,
        team: driver.team,
        lapTime: lapTime,
        gap: index === 0 ? 0 : lapTime - (baseTime + Math.random() * 200),
        sector1: Math.random() > 0.3 ? 'green' : Math.random() > 0.6 ? 'yellow' : 'purple',
        sector2: Math.random() > 0.3 ? 'green' : Math.random() > 0.6 ? 'yellow' : 'purple',
        sector3: Math.random() > 0.3 ? 'green' : Math.random() > 0.6 ? 'yellow' : 'purple'
      };
    });
  };

  const formatTime = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const milliseconds = ms % 1000;
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
  };

  const formatGap = (gap) => {
    if (gap === 0) return '-';
    if (gap < 1000) return `+0.${gap.toString().padStart(3, '0')}`;
    return `+${(gap / 1000).toFixed(3)}`;
  };

  const getSectorColor = (sector) => {
    switch (sector) {
      case 'green': return 'text-green-400';
      case 'yellow': return 'text-yellow-400';
      case 'purple': return 'text-purple-400';
      default: return 'text-white';
    }
  };

  const currentSessionData = sessions.find(s => s.id === currentSession);
  const currentResults = sessionResults[currentSession] || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <Button
              onClick={onBackToDashboard}
              variant="outline"
              className="mb-4"
            >
              ← Torna alla Dashboard
            </Button>
            <h1 className="text-3xl font-bold text-white">{currentCircuit.name}</h1>
            <p className="text-gray-400">{currentCircuit.country} • Round {gameState.currentRound}/24</p>
            {isSprintWeekend && (
              <Badge variant="destructive" className="mt-2">Weekend Sprint</Badge>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Session Control */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-black/40 backdrop-blur-lg border-red-500/30">
              <CardHeader>
                <CardTitle className="text-white">Controllo Sessione</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">{currentSessionData?.name}</h3>
                  <p className="text-gray-400 text-sm">
                    {currentSession.includes('fp') ? `${currentSessionData?.duration} minuti` : 
                     currentSession.includes('q') ? `${currentSessionData?.duration} minuti` :
                     currentSession === 'race' ? `${currentSessionData?.duration} giri` :
                     `${currentSessionData?.duration} minuti`}
                  </p>
                </div>

                {isSessionRunning && (
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Progresso</span>
                      <span className="text-white">{sessionProgress}%</span>
                    </div>
                    <Progress value={sessionProgress} className="h-2" />
                  </div>
                )}

                <Button
                  onClick={() => runSession(currentSession)}
                  disabled={isSessionRunning}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {isSessionRunning ? 'Sessione in corso...' : 'Avvia Sessione'}
                </Button>

                {currentSession === 'race' && (
                  <Button
                    onClick={onNavigateToRace}
                    className="w-full bg-red-600 hover:bg-red-700"
                  >
                    Vai alla Gara Live
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Session Navigation */}
            <Card className="bg-black/40 backdrop-blur-lg border-blue-500/30">
              <CardHeader>
                <CardTitle className="text-white">Sessioni Weekend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {sessions.map((session) => (
                    <Button
                      key={session.id}
                      onClick={() => setCurrentSession(session.id)}
                      variant={currentSession === session.id ? "default" : "outline"}
                      className="w-full justify-start"
                      disabled={session.id === 'race' && !sessionResults['q3']}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span>{session.name}</span>
                        {sessionResults[session.id] && (
                          <Badge variant="secondary" className="ml-2">✓</Badge>
                        )}
                      </div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results */}
          <div className="lg:col-span-2">
            <Card className="bg-black/40 backdrop-blur-lg border-yellow-500/30">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  Risultati - {currentSessionData?.name}
                  {isSessionRunning && (
                    <Badge variant="destructive" className="animate-pulse">LIVE</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {currentResults.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-400">Nessun risultato disponibile</p>
                    <p className="text-gray-500 text-sm">Avvia la sessione per vedere i risultati</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {currentResults.map((result) => (
                      <div
                        key={result.position}
                        className={`flex items-center justify-between p-3 rounded bg-gray-800/40 ${
                          [gameState.playerTeam?.driver1?.name, gameState.playerTeam?.driver2?.name].includes(result.driver)
                            ? 'border border-blue-500/50 bg-blue-900/20'
                            : ''
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                            {result.position}
                          </Badge>
                          <div>
                            <div className="text-white font-medium">{result.driver}</div>
                            <div className="text-gray-400 text-sm">{result.team}</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          {/* Settori */}
                          <div className="flex gap-1">
                            <div className={`w-3 h-3 rounded ${
                              result.sector1 === 'green' ? 'bg-green-400' :
                              result.sector1 === 'yellow' ? 'bg-yellow-400' :
                              result.sector1 === 'purple' ? 'bg-purple-400' : 'bg-gray-400'
                            }`}></div>
                            <div className={`w-3 h-3 rounded ${
                              result.sector2 === 'green' ? 'bg-green-400' :
                              result.sector2 === 'yellow' ? 'bg-yellow-400' :
                              result.sector2 === 'purple' ? 'bg-purple-400' : 'bg-gray-400'
                            }`}></div>
                            <div className={`w-3 h-3 rounded ${
                              result.sector3 === 'green' ? 'bg-green-400' :
                              result.sector3 === 'yellow' ? 'bg-yellow-400' :
                              result.sector3 === 'purple' ? 'bg-purple-400' : 'bg-gray-400'
                            }`}></div>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-white font-mono">{formatTime(result.lapTime)}</div>
                            <div className="text-gray-400 text-sm font-mono">{formatGap(result.gap)}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeekendView;