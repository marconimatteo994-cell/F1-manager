import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { F1_CIRCUITS_2025, F1_DRIVERS_2024 } from '../data/mock';

const WeekendView = ({ gameState, onBackToDashboard, onNavigateToRace }) => {
  const [currentSession, setCurrentSession] = useState('fp1');
  const [sessionResults, setSessionResults] = useState({});
  const [isSessionRunning, setIsSessionRunning] = useState(false);
  const [sessionProgress, setSessionProgress] = useState(0);
  const [currentDriverSectors, setCurrentDriverSectors] = useState({});
  const [liveSessionData, setLiveSessionData] = useState([]);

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
    setCurrentDriverSectors({});
    setLiveSessionData([]);
    
    // Inizializza i piloti
    const drivers = [...F1_DRIVERS_2024].sort(() => Math.random() - 0.5);
    const initialData = drivers.map((driver, index) => ({
      position: index + 1,
      driver: driver.name,
      team: driver.team,
      lapTime: null,
      gap: 0,
      sector1: null,
      sector2: null,
      sector3: null,
      currentSector: 0, // 0=non iniziato, 1=settore1, 2=settore2, 3=settore3, 4=completato
      isRunning: false
    }));
    
    setLiveSessionData(initialData);

    // Simulazione realistica di 2 minuti
    const totalTime = 120000; // 2 minuti in milliseconds
    const updateInterval = 200; // Aggiorna ogni 200ms
    const totalUpdates = totalTime / updateInterval;

    for (let i = 0; i <= totalUpdates; i++) {
      const progress = (i / totalUpdates) * 100;
      setSessionProgress(progress);
      
      // Simula progressione piloti attraverso i settori
      if (i % 5 === 0) { // Ogni secondo circa
        updateDriverSectors(initialData, i, totalUpdates);
      }
      
      await new Promise(resolve => setTimeout(resolve, updateInterval));
    }

    // Genera risultati finali
    const results = generateFinalResults(sessionId, initialData);
    setSessionResults(prev => ({ ...prev, [sessionId]: results }));
    setIsSessionRunning(false);
  };

  const updateDriverSectors = (drivers, currentUpdate, totalUpdates) => {
    const updatedData = drivers.map(driver => {
      const progressFactor = currentUpdate / totalUpdates;
      const driverSpeed = 0.8 + Math.random() * 0.4; // Velocità variabile per pilota
      const adjustedProgress = progressFactor * driverSpeed;
      
      let newDriver = { ...driver };
      
      if (adjustedProgress > 0.15 && !newDriver.sector1 && newDriver.currentSector < 1) {
        newDriver.sector1 = generateSectorColor();
        newDriver.currentSector = 1;
        newDriver.isRunning = true;
      }
      
      if (adjustedProgress > 0.5 && !newDriver.sector2 && newDriver.currentSector < 2) {
        newDriver.sector2 = generateSectorColor();
        newDriver.currentSector = 2;
      }
      
      if (adjustedProgress > 0.85 && !newDriver.sector3 && newDriver.currentSector < 3) {
        newDriver.sector3 = generateSectorColor();
        newDriver.currentSector = 3;
        // Genera tempo giro completo
        const baseTime = 90000 + Math.random() * 5000;
        newDriver.lapTime = baseTime + (Math.random() * 2000);
        newDriver.isRunning = false;
      }
      
      return newDriver;
    });
    
    // Ordina per tempo giro (i piloti senza tempo vanno in fondo)
    const sortedData = updatedData.sort((a, b) => {
      if (!a.lapTime && !b.lapTime) return 0;
      if (!a.lapTime) return 1;
      if (!b.lapTime) return -1;
      return a.lapTime - b.lapTime;
    }).map((driver, index) => ({
      ...driver,
      position: index + 1,
      gap: index === 0 || !driver.lapTime ? 0 : driver.lapTime - updatedData.find(d => d.lapTime)?.lapTime || 0
    }));
    
    setLiveSessionData(sortedData);
  };

  const generateSectorColor = () => {
    const rand = Math.random();
    if (rand > 0.7) return 'purple'; // Migliore tempo
    if (rand > 0.4) return 'green';  // Tempo personale
    return 'yellow'; // Peggioramento
  };

  const generateFinalResults = (sessionId, liveData) => {
    return liveData.map(driver => ({
      ...driver,
      sector1: driver.sector1 || 'gray',
      sector2: driver.sector2 || 'gray',
      sector3: driver.sector3 || 'gray',
      lapTime: driver.lapTime || 95000 + Math.random() * 5000
    })).sort((a, b) => a.lapTime - b.lapTime).map((driver, index) => ({
      ...driver,
      position: index + 1,
      gap: index === 0 ? 0 : driver.lapTime - liveData[0].lapTime
    }));
  };

  const formatTime = (ms) => {
    if (!ms) return '--:--.---';
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const milliseconds = ms % 1000;
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
  };

  const formatGap = (gap) => {
    if (gap === 0) return '-';
    if (gap < 1000) return `+0.${Math.round(gap).toString().padStart(3, '0')}`;
    return `+${(gap / 1000).toFixed(3)}`;
  };

  const getSectorColor = (sector) => {
    switch (sector) {
      case 'green': return 'bg-green-500';
      case 'yellow': return 'bg-yellow-500';
      case 'purple': return 'bg-purple-500';
      case 'gray': return 'bg-gray-500';
      default: return 'bg-gray-700';
    }
  };

  const currentSessionData = sessions.find(s => s.id === currentSession);
  const displayData = isSessionRunning ? liveSessionData : (sessionResults[currentSession] || []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <Button
              onClick={onBackToDashboard}
              variant="outline"
              className="mb-4 text-white border-white/20 hover:bg-white/10"
            >
              ← Torna alla Dashboard
            </Button>
            <h1 className="text-4xl font-bold text-white mb-2">{currentCircuit.name}</h1>
            <p className="text-gray-300 text-lg">{currentCircuit.country} • Round {gameState.currentRound}/24</p>
            {isSprintWeekend && (
              <Badge variant="destructive" className="mt-2 text-lg px-3 py-1">Weekend Sprint</Badge>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Session Control */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-black/60 backdrop-blur-lg border-red-500/40">
              <CardHeader>
                <CardTitle className="text-white text-xl">Controllo Sessione</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">{currentSessionData?.name}</h3>
                  <p className="text-gray-300 text-base">
                    {currentSession.includes('fp') ? `${currentSessionData?.duration} minuti` : 
                     currentSession.includes('q') ? `${currentSessionData?.duration} minuti` :
                     currentSession === 'race' ? `${currentSessionData?.duration} giri` :
                     `${currentSessionData?.duration} minuti`}
                  </p>
                </div>

                {isSessionRunning && (
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-300 text-lg">Progresso</span>
                      <span className="text-white text-lg font-bold">{Math.round(sessionProgress)}%</span>
                    </div>
                    <Progress value={sessionProgress} className="h-3" />
                    <div className="text-center">
                      <Badge variant="destructive" className="animate-pulse text-lg px-4 py-2">
                        🔴 SESSIONE LIVE
                      </Badge>
                    </div>
                  </div>
                )}

                <Button
                  onClick={() => runSession(currentSession)}
                  disabled={isSessionRunning}
                  className="w-full bg-green-600 hover:bg-green-700 text-lg py-3"
                >
                  {isSessionRunning ? '⏱️ Sessione in corso...' : '🚀 Avvia Sessione'}
                </Button>

                {currentSession === 'race' && (
                  <Button
                    onClick={onNavigateToRace}
                    className="w-full bg-red-600 hover:bg-red-700 text-lg py-3"
                  >
                    🏁 Vai alla Gara Live
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Session Navigation */}
            <Card className="bg-black/60 backdrop-blur-lg border-blue-500/40">
              <CardHeader>
                <CardTitle className="text-white text-xl">Sessioni Weekend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {sessions.map((session) => (
                    <Button
                      key={session.id}
                      onClick={() => setCurrentSession(session.id)}
                      variant={currentSession === session.id ? "default" : "outline"}
                      className="w-full justify-start text-left py-3 text-base"
                      disabled={session.id === 'race' && !sessionResults['q3']}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-medium">{session.name}</span>
                        {sessionResults[session.id] && (
                          <Badge variant="secondary" className="ml-2">✅</Badge>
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
            <Card className="bg-black/60 backdrop-blur-lg border-yellow-500/40">
              <CardHeader>
                <CardTitle className="text-white text-xl flex items-center gap-3">
                  📊 Risultati - {currentSessionData?.name}
                  {isSessionRunning && (
                    <Badge variant="destructive" className="animate-pulse text-base px-3 py-1">🔴 LIVE</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {displayData.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-300 text-xl">Nessun risultato disponibile</p>
                    <p className="text-gray-400 text-base mt-2">Avvia la sessione per vedere i risultati</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {displayData.map((result) => (
                      <div
                        key={result.driver}
                        className={`flex items-center justify-between p-4 rounded-lg border transition-all ${
                          [gameState.playerTeam?.driver1?.name, gameState.playerTeam?.driver2?.name].includes(result.driver)
                            ? 'border-blue-400 bg-blue-900/30 shadow-lg'
                            : 'border-gray-600 bg-gray-800/40'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <Badge variant="outline" className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold">
                            {result.position}
                          </Badge>
                          <div>
                            <div className="text-white font-bold text-lg">{result.driver}</div>
                            <div className="text-gray-300 text-sm">{result.team}</div>
                            {result.isRunning && (
                              <Badge variant="destructive" className="mt-1 text-xs animate-pulse">IN PISTA</Badge>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-6">
                          {/* Settori più grandi e realistici */}
                          <div className="flex gap-2">
                            <div className={`w-6 h-6 rounded ${getSectorColor(result.sector1)} border-2 border-white/20 ${
                              result.currentSector === 1 && result.isRunning ? 'animate-pulse' : ''
                            }`}></div>
                            <div className={`w-6 h-6 rounded ${getSectorColor(result.sector2)} border-2 border-white/20 ${
                              result.currentSector === 2 && result.isRunning ? 'animate-pulse' : ''
                            }`}></div>
                            <div className={`w-6 h-6 rounded ${getSectorColor(result.sector3)} border-2 border-white/20 ${
                              result.currentSector === 3 && result.isRunning ? 'animate-pulse' : ''
                            }`}></div>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-white font-mono text-lg font-bold">{formatTime(result.lapTime)}</div>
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