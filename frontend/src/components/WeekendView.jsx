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
  const [liveSessionData, setLiveSessionData] = useState([]);
  const [sessionFlags, setSessionFlags] = useState({
    current: 'green',
    message: '',
    duration: 0
  });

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
    setLiveSessionData([]);
    setSessionFlags({ current: 'green', message: '🟢 Sessione iniziata!', duration: 0 });
    
    // Determina quanti piloti partecipano
    let participatingDrivers = [...F1_DRIVERS_2024];
    
    // Sistema qualifiche: elimina piloti nelle varie fasi
    if (sessionId === 'q2' && sessionResults['q1']) {
      participatingDrivers = sessionResults['q1'].slice(0, 15).map(result => 
        F1_DRIVERS_2024.find(d => d.name === result.driver)
      );
    } else if (sessionId === 'q3' && sessionResults['q2']) {
      participatingDrivers = sessionResults['q2'].slice(0, 10).map(result => 
        F1_DRIVERS_2024.find(d => d.name === result.driver)
      );
    }
    
    // Inizializza i piloti con settori fissi
    const initialData = participatingDrivers.map((driver, index) => ({
      position: index + 1,
      driver: driver.name,
      team: driver.team,
      lapTime: null,
      gap: 0,
      sector1: null,
      sector2: null,
      sector3: null,
      sector1Color: generateSectorColor(),
      sector2Color: generateSectorColor(),  
      sector3Color: generateSectorColor(),
      currentSector: 0,
      isRunning: false,
      incident: false
    }));
    
    setLiveSessionData(initialData);

    // Simulazione realistica di 2 minuti
    const totalTime = 120000;
    const updateInterval = 200;
    const totalUpdates = totalTime / updateInterval;

    for (let i = 0; i <= totalUpdates; i++) {
      const progress = (i / totalUpdates) * 100;
      setSessionProgress(progress);
      
      // Gestisci bandiere durante la sessione
      if (i % 25 === 0) { // Ogni 5 secondi circa
        handleSessionFlags(i, totalUpdates);
      }
      
      // Simula progressione piloti attraverso i settori
      if (i % 5 === 0) {
        updateDriverSectors(initialData, i, totalUpdates);
      }
      
      await new Promise(resolve => setTimeout(resolve, updateInterval));
    }

    // Genera risultati finali
    const results = generateFinalResults(sessionId, initialData);
    setSessionResults(prev => ({ ...prev, [sessionId]: results }));
    setIsSessionRunning(false);
    setSessionFlags({ current: 'green', message: '🏁 Sessione completata!', duration: 0 });
  };

  const handleSessionFlags = (currentUpdate, totalUpdates) => {
    // Decrementa durata bandiera attuale
    if (sessionFlags.duration > 0) {
      setSessionFlags(prev => ({ ...prev, duration: prev.duration - 1 }));
      return;
    }

    // Possibilità di generare bandiere durante la sessione
    if (sessionFlags.current === 'green' && Math.random() > 0.95) { // 5% chance
      const flagType = Math.random();
      
      if (flagType > 0.6) {
        // Bandiera Gialla
        setSessionFlags({
          current: 'yellow',
          message: '🟡 BANDIERA GIALLA - Incidente in curva!',
          duration: 15 // 15 aggiornamenti = ~3 secondi
        });
      } else if (flagType > 0.85) {
        // Bandiera Rossa (più rara)
        setSessionFlags({
          current: 'red',
          message: '🔴 BANDIERA ROSSA - Sessione interrotta!',
          duration: 25 // 25 aggiornamenti = ~5 secondi
        });
      }
    } else if (sessionFlags.current !== 'green' && sessionFlags.duration === 0) {
      // Torna a bandiera verde
      setSessionFlags({
        current: 'green',
        message: '🟢 Bandiera verde - Sessione ripresa!',
        duration: 0
      });
    }
  };

  const updateDriverSectors = (drivers, currentUpdate, totalUpdates) => {
    const updatedData = drivers.map(driver => {
      const progressFactor = currentUpdate / totalUpdates;
      const driverSpeed = 0.8 + Math.random() * 0.4;
      const adjustedProgress = progressFactor * driverSpeed;
      
      let newDriver = { ...driver };
      
      // Durante bandiera rossa, i piloti si fermano
      if (sessionFlags.current === 'red') {
        return newDriver;
      }
      
      // Possibilità di incidente per singolo pilota
      if (Math.random() > 0.998 && !newDriver.incident) {
        newDriver.incident = true;
        newDriver.isRunning = false;
      }
      
      if (!newDriver.incident) {
        // Settore 1: si accende al 25%
        if (adjustedProgress > 0.25 && !newDriver.sector1 && newDriver.currentSector < 1) {
          newDriver.sector1 = newDriver.sector1Color;
          newDriver.currentSector = 1;
          newDriver.isRunning = true;
        }
        
        // Settore 2: si accende al 60%
        if (adjustedProgress > 0.6 && !newDriver.sector2 && newDriver.currentSector < 2) {
          newDriver.sector2 = newDriver.sector2Color;
          newDriver.currentSector = 2;
        }
        
        // Settore 3: si accende al 85%
        if (adjustedProgress > 0.85 && !newDriver.sector3 && newDriver.currentSector < 3) {
          newDriver.sector3 = newDriver.sector3Color;
          newDriver.currentSector = 3;
          const baseTime = 90000 + Math.random() * 5000;
          newDriver.lapTime = baseTime + (Math.random() * 2000);
          newDriver.isRunning = false;
        }
      }
      
      return newDriver;
    });
    
    // Ordina per tempo giro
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
    if (rand > 0.7) return 'purple';
    if (rand > 0.4) return 'green';  
    return 'yellow';
  };

  const generateFinalResults = (sessionId, liveData) => {
    const finalResults = liveData.map(driver => ({
      ...driver,
      sector1: driver.sector1 || 'gray',
      sector2: driver.sector2 || 'gray',
      sector3: driver.sector3 || 'gray',
      lapTime: driver.lapTime || 95000 + Math.random() * 5000
    })).sort((a, b) => a.lapTime - b.lapTime).map((driver, index) => ({
      ...driver,
      position: index + 1,
      gap: index === 0 ? 0 : driver.lapTime - liveData[0]?.lapTime || 0
    }));

    if (sessionId === 'q1') {
      console.log('🏁 Q1 COMPLETATO: Eliminati ultimi 5 piloti');
    } else if (sessionId === 'q2') {
      console.log('🏁 Q2 COMPLETATO: Eliminati altri 5 piloti');
    } else if (sessionId === 'q3') {
      console.log(`🏆 POLE POSITION: ${finalResults[0]?.driver}!`);
    }

    return finalResults;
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

  const getFlagColor = () => {
    switch (sessionFlags.current) {
      case 'yellow': return 'bg-yellow-500 animate-pulse';
      case 'red': return 'bg-red-500 animate-ping';
      default: return 'bg-green-500';
    }
  };

  const currentSessionData = sessions.find(s => s.id === currentSession);
  const displayData = isSessionRunning ? liveSessionData : (sessionResults[currentSession] || []);

  const getQualifyingMessage = () => {
    if (currentSession === 'q1') return '⚠️ I ultimi 5 piloti saranno eliminati';
    if (currentSession === 'q2') return '⚠️ I ultimi 5 piloti saranno eliminati';  
    if (currentSession === 'q3') return '🏆 Si assegna la POLE POSITION';
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header with Session Flags */}
        <div className="flex justify-between items-center">
          <div>
            <Button
              onClick={onBackToDashboard}
              variant="outline"
              className="mb-4 text-white border-white/20 hover:bg-white/10"
            >
              ← Torna alla Dashboard
            </Button>
            <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
              {currentCircuit.name}
              {isSessionRunning && (
                <div className={`w-6 h-6 rounded-full ${getFlagColor()}`}></div>
              )}
            </h1>
            <p className="text-gray-300 text-lg">{currentCircuit.country} • Round {gameState.currentRound}/24</p>
            {isSprintWeekend && (
              <Badge variant="destructive" className="mt-2 text-lg px-3 py-1">Weekend Sprint</Badge>
            )}
            
            {/* Session Flag Messages */}
            {sessionFlags.message && isSessionRunning && (
              <div className="mt-3 p-2 bg-black/60 border border-white/20 rounded">
                <p className="text-white font-bold">{sessionFlags.message}</p>
                {sessionFlags.duration > 0 && (
                  <p className="text-gray-400 text-sm">Durata: {Math.ceil(sessionFlags.duration / 5)} secondi rimanenti</p>
                )}
              </div>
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
                  
                  {getQualifyingMessage() && (
                    <div className="mt-2 p-2 bg-yellow-600/20 border border-yellow-500/40 rounded">
                      <p className="text-yellow-300 text-sm font-bold">{getQualifyingMessage()}</p>
                    </div>
                  )}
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
                  {currentSession === 'q3' && sessionResults['q3'] && !isSessionRunning && (
                    <Badge className="bg-yellow-500 text-black font-bold">🏆 POLE: {sessionResults['q3'][0]?.driver}</Badge>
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
                    {displayData.map((result, index) => (
                      <div
                        key={result.driver}
                        className={`flex items-center justify-between p-4 rounded-lg border transition-all ${
                          [gameState.playerTeam?.driver1?.name, gameState.playerTeam?.driver2?.name].includes(result.driver)
                            ? 'border-blue-400 bg-blue-900/30 shadow-lg'
                            : 'border-gray-600 bg-gray-800/40'
                        } ${
                          ((currentSession === 'q1' || currentSession === 'q2') && index >= displayData.length - 5) ||
                          (currentSession === 'q3' && index === 0)
                            ? (currentSession === 'q3' && index === 0 
                                ? 'border-yellow-400 bg-yellow-900/20' 
                                : 'border-red-400 bg-red-900/20')
                            : ''
                        } ${
                          result.incident ? 'border-red-500 bg-red-900/30' : ''
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <Badge variant="outline" className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold">
                            {result.position}
                          </Badge>
                          <div>
                            <div className="text-white font-bold text-lg">{result.driver}</div>
                            <div className="text-gray-300 text-sm">{result.team}</div>
                            <div className="flex gap-1 mt-1">
                              {result.isRunning && (
                                <Badge variant="destructive" className="text-xs animate-pulse">IN PISTA</Badge>
                              )}
                              {result.incident && (
                                <Badge variant="destructive" className="text-xs">💥 INCIDENTE</Badge>
                              )}
                              {currentSession === 'q3' && index === 0 && !isSessionRunning && (
                                <Badge className="bg-yellow-500 text-black font-bold text-xs">🏆 POLE</Badge>
                              )}
                              {((currentSession === 'q1' || currentSession === 'q2') && index >= displayData.length - 5) && !isSessionRunning && (
                                <Badge variant="destructive" className="text-xs">❌ ELIMINATO</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-6">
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
                            <div className="text-white font-mono text-lg font-bold">
                              {result.incident ? 'DNF' : formatTime(result.lapTime)}
                            </div>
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