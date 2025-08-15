import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { F1_CIRCUITS_2025, F1_DRIVERS_2024 } from '../data/mock';

const RaceView = ({ gameState, onRaceComplete }) => {
  const [raceStatus, setRaceStatus] = useState('pre-race'); // pre-race, racing, finished
  const [currentLap, setCurrentLap] = useState(0);
  const [raceResults, setRaceResults] = useState([]);
  const [raceStrategy, setRaceStrategy] = useState({
    driver1: { style: 'balanced', pitStop: false, tyres: 'medium', pitStopCount: 0 },
    driver2: { style: 'balanced', pitStop: false, tyres: 'medium', pitStopCount: 0 }
  });
  const [raceEvents, setRaceEvents] = useState([]);
  const [raceFlags, setRaceFlags] = useState({
    current: 'green', // green, yellow, safety-car, red
    message: '',
    duration: 0
  });

  const currentCircuit = F1_CIRCUITS_2025[gameState.currentRound - 1] || F1_CIRCUITS_2025[0];
  const totalLaps = currentCircuit.laps;

  useEffect(() => {
    if (raceStatus === 'racing' && currentLap < totalLaps) {
      const timer = setTimeout(() => {
        setCurrentLap(prev => prev + 1);
        updateRacePositions();
        generateRaceEvents();
        handleRaceFlags();
      }, 3000); // 3 secondi per giro per più realismo
      return () => clearTimeout(timer);
    } else if (currentLap >= totalLaps && raceStatus === 'racing') {
      setRaceStatus('finished');
      addRaceEvent('🏁 GARA TERMINATA! Bandiera a scacchi!');
    }
  }, [raceStatus, currentLap, totalLaps]);

  const startRace = () => {
    setRaceStatus('racing');
    setCurrentLap(1);
    setRaceFlags({ current: 'green', message: '🟢 Bandiera Verde - Gara Iniziata!', duration: 0 });
    initializeRaceResults();
    addRaceEvent('🏁 PARTENZA! Semaforo spento - via alla gara!');
  };

  const initializeRaceResults = () => {
    const drivers = [...F1_DRIVERS_2024].sort(() => Math.random() - 0.5);
    const results = drivers.map((driver, index) => ({
      position: index + 1,
      driver: driver.name,
      team: driver.team,
      lapTime: 90000 + Math.random() * 3000,
      gap: index * (1000 + Math.random() * 2000),
      tyres: Math.random() > 0.6 ? 'soft' : Math.random() > 0.3 ? 'medium' : 'hard',
      pitStops: 0,
      status: 'running'
    }));
    setRaceResults(results);
  };

  const updateRacePositions = () => {
    setRaceResults(prev => {
      const updated = prev.map(result => {
        // Simula cambiamenti di posizione basati sullo stile di guida
        const isPlayerDriver = [gameState.playerTeam?.driver1?.name, gameState.playerTeam?.driver2?.name].includes(result.driver);
        let performanceModifier = 1;
        
        if (isPlayerDriver) {
          const driverKey = result.driver === gameState.playerTeam?.driver1?.name ? 'driver1' : 'driver2';
          const strategy = raceStrategy[driverKey];
          
          // Modifica prestazioni in base allo stile
          if (strategy.style === 'aggressive') {
            performanceModifier = 0.95 + Math.random() * 0.1; // Più veloce ma rischio maggiore
          } else if (strategy.style === 'conservative') {
            performanceModifier = 1.02 + Math.random() * 0.05; // Più lento ma costante
          }
        }

        const randomFactor = (Math.random() * 0.1 - 0.05) * performanceModifier;
        const newGap = Math.max(0, result.gap + (result.gap * randomFactor));
        
        return {
          ...result,
          gap: newGap,
          lapTime: (90000 + Math.random() * 3000) * performanceModifier
        };
      });

      // Riordina per gap
      return updated.sort((a, b) => a.gap - b.gap).map((result, index) => ({
        ...result,
        position: index + 1
      }));
    });
  };

  const handleRaceFlags = () => {
    // Decrementa durata bandiera attuale
    if (raceFlags.duration > 0) {
      setRaceFlags(prev => ({ ...prev, duration: prev.duration - 1 }));
      return;
    }

    // Se non c'è bandiera attiva, possibilità di generarne una
    if (raceFlags.current === 'green' && Math.random() > 0.92) { // 8% chance per giro
      const flagType = Math.random();
      
      if (flagType > 0.7) {
        // Bandiera Gialla (30% delle volte)
        setRaceFlags({
          current: 'yellow',
          message: '🟡 BANDIERA GIALLA - Pericolo in pista!',
          duration: 3 // 3 giri
        });
        addRaceEvent('🟡 Bandiera gialla - Rallentare, non sorpassare');
      } else if (flagType > 0.85) {
        // Safety Car (15% delle volte)
        setRaceFlags({
          current: 'safety-car',
          message: '🚗 SAFETY CAR - Gruppo compatto!',
          duration: 4 // 4 giri
        });
        addRaceEvent('🚗 Safety Car in pista! Tutti i piloti in gruppo');
      } else if (flagType > 0.95) {
        // Bandiera Rossa (5% delle volte)
        setRaceFlags({
          current: 'red',
          message: '🔴 BANDIERA ROSSA - Gara interrotta!',
          duration: 6 // 6 giri
        });
        addRaceEvent('🔴 BANDIERA ROSSA! Gara sospesa per grave incidente');
      }
    } else if (raceFlags.current !== 'green' && raceFlags.duration === 0) {
      // Torna a bandiera verde
      setRaceFlags({
        current: 'green',
        message: '🟢 Bandiera Verde - Gara ripresa!',
        duration: 0
      });
      addRaceEvent('🟢 Bandiera verde - Gara ripresa normalmente');
    }
  };

  const addRaceEvent = (message) => {
    const newEvent = {
      lap: currentLap,
      message,
      time: new Date().toLocaleTimeString()
    };
    setRaceEvents(prev => [newEvent, ...prev.slice(0, 9)]);
  };

  const generateRaceEvents = () => {
    if (Math.random() > 0.85) { // 15% chance per evento
      const events = [
        'Pit stop per',
        'Sorpasso spettacolare di',
        'Giro veloce per',
        'Problema tecnico per',
        'Investigazione steward per',
        'Cambio gomme per',
        'Strategia aggressiva di',
        'Difesa brillante di'
      ];
      
      const randomEvent = events[Math.floor(Math.random() * events.length)];
      const randomDriver = F1_DRIVERS_2024[Math.floor(Math.random() * F1_DRIVERS_2024.length)];
      
      addRaceEvent(`${randomEvent} ${randomDriver.name}`);
    }
  };

  const executePitStop = (driverKey) => {
    const driverName = gameState.playerTeam?.[driverKey]?.name;
    
    setRaceStrategy(prev => ({
      ...prev,
      [driverKey]: {
        ...prev[driverKey],
        pitStop: true,
        pitStopCount: prev[driverKey].pitStopCount + 1,
        tyres: prev[driverKey].tyres === 'soft' ? 'medium' : 
               prev[driverKey].tyres === 'medium' ? 'hard' : 'soft'
      }
    }));

    // Simula perdita di tempo per pit stop (20-30 secondi)
    const pitStopTime = 20000 + Math.random() * 10000;
    setRaceResults(prev => prev.map(result => 
      result.driver === driverName 
        ? { ...result, gap: result.gap + pitStopTime, pitStops: result.pitStops + 1, tyres: result.tyres }
        : result
    ));

    addRaceEvent(`🔧 PIT STOP per ${driverName} - Cambio gomme completato!`);
    
    // Reset flag pit stop dopo 2 secondi
    setTimeout(() => {
      setRaceStrategy(prev => ({
        ...prev,
        [driverKey]: { ...prev[driverKey], pitStop: false }
      }));
    }, 2000);
  };

  const setDrivingStyle = (driverKey, style) => {
    setRaceStrategy(prev => ({
      ...prev,
      [driverKey]: {
        ...prev[driverKey],
        style
      }
    }));

    const driverName = gameState.playerTeam?.[driverKey]?.name;
    const styleText = style === 'aggressive' ? 'AGGRESSIVO' : 
                     style === 'conservative' ? 'CAUTO' : 'BILANCIATO';
    addRaceEvent(`📻 ${driverName} passa in modalità ${styleText}`);
  };

  const formatTime = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatGap = (gap) => {
    if (gap === 0) return 'Leader';
    if (gap < 1000) return `+0.${gap.toString().padStart(3, '0')}`;
    return `+${(gap / 1000).toFixed(1)}s`;
  };

  const getTyreColor = (tyre) => {
    switch (tyre) {
      case 'soft': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-white';
      default: return 'bg-gray-500';
    }
  };

  const getFlagColor = () => {
    switch (raceFlags.current) {
      case 'yellow': return 'bg-yellow-500 animate-pulse';
      case 'safety-car': return 'bg-orange-500 animate-bounce';
      case 'red': return 'bg-red-500 animate-ping';
      default: return 'bg-green-500';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header with Race Flags */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-white flex items-center gap-3">
              🏁 Gara Live
              <div className={`w-6 h-6 rounded-full ${getFlagColor()}`}></div>
            </h1>
            <p className="text-gray-300 text-lg">{currentCircuit.name} • {currentCircuit.country}</p>
            {raceFlags.message && (
              <div className="mt-2 p-2 bg-black/60 border border-white/20 rounded">
                <p className="text-white font-bold">{raceFlags.message}</p>
                {raceFlags.duration > 0 && (
                  <p className="text-gray-400 text-sm">Durata: {raceFlags.duration} giri rimanenti</p>
                )}
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-white">
              Giro {currentLap}/{totalLaps}
            </div>
            <Progress value={(currentLap / totalLaps) * 100} className="w-48 h-3 mt-2" />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Race Control */}
          <div className="space-y-6">
            {raceStatus === 'pre-race' && (
              <Card className="bg-black/60 backdrop-blur-lg border-green-500/40">
                <CardHeader>
                  <CardTitle className="text-white text-xl">Controllo Gara</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={startRace}
                    className="w-full bg-green-600 hover:bg-green-700 text-xl py-4"
                  >
                    🏁 Avvia Gara
                  </Button>
                </CardContent>
              </Card>
            )}

            {raceStatus === 'racing' && (
              <Card className="bg-black/60 backdrop-blur-lg border-red-500/40">
                <CardHeader>
                  <CardTitle className="text-white text-xl flex items-center gap-2">
                    🎮 Strategia Team
                    <Badge variant="destructive" className="animate-pulse">LIVE</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Driver 1 Controls */}
                  <div className="space-y-3 p-3 bg-blue-900/20 rounded border border-blue-500/30">
                    <h4 className="text-white font-bold text-lg">{gameState.playerTeam?.driver1?.name}</h4>
                    
                    <div>
                      <label className="text-gray-300 text-sm mb-1 block">Stile di Guida</label>
                      <Select onValueChange={(value) => setDrivingStyle('driver1', value)}>
                        <SelectTrigger className="bg-black/30 border-blue-500/50 text-white">
                          <SelectValue placeholder={raceStrategy.driver1.style === 'aggressive' ? '🔥 Aggressivo' : 
                                                   raceStrategy.driver1.style === 'conservative' ? '🛡️ Cauto' : '⚖️ Bilanciato'} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="aggressive">🔥 Aggressivo (Veloce ma rischioso)</SelectItem>
                          <SelectItem value="balanced">⚖️ Bilanciato (Equilibrato)</SelectItem>
                          <SelectItem value="conservative">🛡️ Cauto (Sicuro ma lento)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      onClick={() => executePitStop('driver1')}
                      disabled={raceStrategy.driver1.pitStop}
                      className="w-full bg-orange-600 hover:bg-orange-700"
                    >
                      {raceStrategy.driver1.pitStop ? '⏱️ Pit Stop in corso...' : `🔧 Pit Stop (${raceStrategy.driver1.pitStopCount})`}
                    </Button>
                  </div>

                  {/* Driver 2 Controls */}
                  <div className="space-y-3 p-3 bg-green-900/20 rounded border border-green-500/30">
                    <h4 className="text-white font-bold text-lg">{gameState.playerTeam?.driver2?.name}</h4>
                    
                    <div>
                      <label className="text-gray-300 text-sm mb-1 block">Stile di Guida</label>
                      <Select onValueChange={(value) => setDrivingStyle('driver2', value)}>
                        <SelectTrigger className="bg-black/30 border-green-500/50 text-white">
                          <SelectValue placeholder={raceStrategy.driver2.style === 'aggressive' ? '🔥 Aggressivo' : 
                                                   raceStrategy.driver2.style === 'conservative' ? '🛡️ Cauto' : '⚖️ Bilanciato'} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="aggressive">🔥 Aggressivo (Veloce ma rischioso)</SelectItem>
                          <SelectItem value="balanced">⚖️ Bilanciato (Equilibrato)</SelectItem>
                          <SelectItem value="conservative">🛡️ Cauto (Sicuro ma lento)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      onClick={() => executePitStop('driver2')}
                      disabled={raceStrategy.driver2.pitStop}
                      className="w-full bg-orange-600 hover:bg-orange-700"
                    >
                      {raceStrategy.driver2.pitStop ? '⏱️ Pit Stop in corso...' : `🔧 Pit Stop (${raceStrategy.driver2.pitStopCount})`}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Race Events */}
            <Card className="bg-black/60 backdrop-blur-lg border-yellow-500/40">
              <CardHeader>
                <CardTitle className="text-white text-xl">📻 Radio & Eventi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {raceEvents.length === 0 ? (
                    <p className="text-gray-400 text-sm">In attesa di eventi...</p>
                  ) : (
                    raceEvents.map((event, index) => (
                      <div key={index} className="text-sm p-2 bg-gray-800/40 rounded">
                        <div className="flex justify-between">
                          <span className="text-yellow-400 font-bold">Giro {event.lap}</span>
                          <span className="text-gray-400">{event.time}</span>
                        </div>
                        <div className="text-white font-medium">{event.message}</div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {raceStatus === 'finished' && (
              <Card className="bg-black/60 backdrop-blur-lg border-green-500/40">
                <CardHeader>
                  <CardTitle className="text-white text-xl">🏆 Gara Completata</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={onRaceComplete}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-3"
                  >
                    Torna alla Dashboard
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Race Results */}
          <div className="lg:col-span-2">
            <Card className="bg-black/60 backdrop-blur-lg border-white/40">
              <CardHeader>
                <CardTitle className="text-white text-xl flex items-center justify-between">
                  🏁 Classifica Live
                  {raceStatus === 'racing' && (
                    <Badge variant="destructive" className="animate-pulse text-base px-3 py-1">🔴 LIVE</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {raceResults.map((result) => (
                    <div
                      key={result.driver}
                      className={`flex items-center justify-between p-4 rounded-lg border transition-all ${
                        [gameState.playerTeam?.driver1?.name, gameState.playerTeam?.driver2?.name].includes(result.driver)
                          ? 'border-blue-400 bg-blue-900/40 shadow-lg'
                          : 'border-gray-600 bg-gray-800/40'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold">
                          {result.position}
                        </Badge>
                        <div>
                          <div className="text-white font-bold text-lg">{result.driver}</div>
                          <div className="text-gray-300 text-sm">{result.team}</div>
                          {/* Mostra stile guida per piloti del giocatore */}
                          {[gameState.playerTeam?.driver1?.name, gameState.playerTeam?.driver2?.name].includes(result.driver) && (
                            <div className="flex gap-1 mt-1">
                              {(() => {
                                const driverKey = result.driver === gameState.playerTeam?.driver1?.name ? 'driver1' : 'driver2';
                                const style = raceStrategy[driverKey].style;
                                return (
                                  <Badge 
                                    variant="outline" 
                                    className={`text-xs ${
                                      style === 'aggressive' ? 'border-red-400 text-red-400' :
                                      style === 'conservative' ? 'border-green-400 text-green-400' :
                                      'border-yellow-400 text-yellow-400'
                                    }`}
                                  >
                                    {style === 'aggressive' ? '🔥' : style === 'conservative' ? '🛡️' : '⚖️'}
                                  </Badge>
                                );
                              })()}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6">
                        {/* Tyre Indicator */}
                        <div className="flex items-center gap-2">
                          <div className={`w-5 h-5 rounded-full ${getTyreColor(result.tyres)} border-2 border-white`}></div>
                          <span className="text-xs text-gray-300 font-bold">{result.pitStops} pit</span>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-white font-mono text-lg font-bold">{formatGap(result.gap)}</div>
                          {raceStatus === 'racing' && (
                            <div className="text-gray-400 text-sm font-mono">
                              {formatTime(result.lapTime)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RaceView;