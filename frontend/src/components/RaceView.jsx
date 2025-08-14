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
    driver1: { style: 'balanced', pitStop: false, tyres: 'medium' },
    driver2: { style: 'balanced', pitStop: false, tyres: 'medium' }
  });
  const [raceEvents, setRaceEvents] = useState([]);

  const currentCircuit = F1_CIRCUITS_2025[gameState.currentRound - 1] || F1_CIRCUITS_2025[0];
  const totalLaps = currentCircuit.laps;

  useEffect(() => {
    if (raceStatus === 'racing' && currentLap < totalLaps) {
      const timer = setTimeout(() => {
        setCurrentLap(prev => prev + 1);
        updateRacePositions();
        generateRaceEvents();
      }, 2000);
      return () => clearTimeout(timer);
    } else if (currentLap >= totalLaps && raceStatus === 'racing') {
      setRaceStatus('finished');
    }
  }, [raceStatus, currentLap, totalLaps]);

  const startRace = () => {
    setRaceStatus('racing');
    setCurrentLap(1);
    initializeRaceResults();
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
        // Simula cambiamenti di posizione
        const randomFactor = Math.random() * 0.1 - 0.05; // -5% a +5%
        const newGap = Math.max(0, result.gap + (result.gap * randomFactor));
        
        return {
          ...result,
          gap: newGap,
          lapTime: 90000 + Math.random() * 3000
        };
      });

      // Riordina per gap
      return updated.sort((a, b) => a.gap - b.gap).map((result, index) => ({
        ...result,
        position: index + 1
      }));
    });
  };

  const generateRaceEvents = () => {
    if (Math.random() > 0.85) { // 15% chance per evento
      const events = [
        'Pit stop per',
        'Sorpasso di',
        'Giro veloce per',
        'Bandiera gialla - incidente',
        'DRS abilitato',
        'Investigazione steward per'
      ];
      
      const randomEvent = events[Math.floor(Math.random() * events.length)];
      const randomDriver = F1_DRIVERS_2024[Math.floor(Math.random() * F1_DRIVERS_2024.length)];
      
      const newEvent = {
        lap: currentLap,
        message: `${randomEvent} ${randomDriver.name}`,
        time: new Date().toLocaleTimeString()
      };

      setRaceEvents(prev => [newEvent, ...prev.slice(0, 9)]); // Mantieni solo ultimi 10 eventi
    }
  };

  const executePitStop = (driverKey) => {
    setRaceStrategy(prev => ({
      ...prev,
      [driverKey]: {
        ...prev[driverKey],
        pitStop: true
      }
    }));

    // Simula perdita di tempo per pit stop
    const driverName = gameState.playerTeam?.[driverKey]?.name;
    setRaceResults(prev => prev.map(result => 
      result.driver === driverName 
        ? { ...result, gap: result.gap + 25000, pitStops: result.pitStops + 1 }
        : result
    ));
  };

  const setDrivingStyle = (driverKey, style) => {
    setRaceStrategy(prev => ({
      ...prev,
      [driverKey]: {
        ...prev[driverKey],
        style
      }
    }));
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">🏁 Gara Live</h1>
            <p className="text-gray-400">{currentCircuit.name} • {currentCircuit.country}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-white">
              Giro {currentLap}/{totalLaps}
            </div>
            <Progress value={(currentLap / totalLaps) * 100} className="w-48 h-2 mt-2" />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Race Control */}
          <div className="space-y-6">
            {raceStatus === 'pre-race' && (
              <Card className="bg-black/40 backdrop-blur-lg border-green-500/30">
                <CardHeader>
                  <CardTitle className="text-white">Controllo Gara</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={startRace}
                    className="w-full bg-green-600 hover:bg-green-700 text-lg py-4"
                  >
                    🏁 Avvia Gara
                  </Button>
                </CardContent>
              </Card>
            )}

            {raceStatus === 'racing' && (
              <Card className="bg-black/40 backdrop-blur-lg border-red-500/30">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    Strategia Team
                    <Badge variant="destructive" className="animate-pulse">LIVE</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Driver 1 Controls */}
                  <div className="space-y-2">
                    <h4 className="text-white font-medium">{gameState.playerTeam?.driver1?.name}</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <Select onValueChange={(value) => setDrivingStyle('driver1', value)}>
                        <SelectTrigger className="text-xs">
                          <SelectValue placeholder="Stile" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="aggressive">Aggressivo</SelectItem>
                          <SelectItem value="balanced">Bilanciato</SelectItem>
                          <SelectItem value="conservative">Conservativo</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        onClick={() => executePitStop('driver1')}
                        size="sm"
                        variant="outline"
                        disabled={raceStrategy.driver1.pitStop}
                      >
                        Pit Stop
                      </Button>
                    </div>
                  </div>

                  {/* Driver 2 Controls */}
                  <div className="space-y-2">
                    <h4 className="text-white font-medium">{gameState.playerTeam?.driver2?.name}</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <Select onValueChange={(value) => setDrivingStyle('driver2', value)}>
                        <SelectTrigger className="text-xs">
                          <SelectValue placeholder="Stile" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="aggressive">Aggressivo</SelectItem>
                          <SelectItem value="balanced">Bilanciato</SelectItem>
                          <SelectItem value="conservative">Conservativo</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        onClick={() => executePitStop('driver2')}
                        size="sm"
                        variant="outline"
                        disabled={raceStrategy.driver2.pitStop}
                      >
                        Pit Stop
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Race Events */}
            <Card className="bg-black/40 backdrop-blur-lg border-yellow-500/30">
              <CardHeader>
                <CardTitle className="text-white">Eventi Gara</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {raceEvents.length === 0 ? (
                    <p className="text-gray-400 text-sm">Nessun evento ancora...</p>
                  ) : (
                    raceEvents.map((event, index) => (
                      <div key={index} className="text-sm">
                        <div className="flex justify-between">
                          <span className="text-yellow-400">Giro {event.lap}</span>
                          <span className="text-gray-400">{event.time}</span>
                        </div>
                        <div className="text-white">{event.message}</div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {raceStatus === 'finished' && (
              <Card className="bg-black/40 backdrop-blur-lg border-green-500/30">
                <CardHeader>
                  <CardTitle className="text-white">🏆 Gara Completata</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={onRaceComplete}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    Torna alla Dashboard
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Race Results */}
          <div className="lg:col-span-2">
            <Card className="bg-black/40 backdrop-blur-lg border-white/30">
              <CardHeader>
                <CardTitle className="text-white flex items-center justify-between">
                  Classifica Live
                  {raceStatus === 'racing' && (
                    <Badge variant="destructive" className="animate-pulse">LIVE</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {raceResults.map((result) => (
                    <div
                      key={result.driver}
                      className={`flex items-center justify-between p-3 rounded ${
                        [gameState.playerTeam?.driver1?.name, gameState.playerTeam?.driver2?.name].includes(result.driver)
                          ? 'bg-blue-900/40 border border-blue-500/50'
                          : 'bg-gray-800/40'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className="w-10 h-10 rounded-full flex items-center justify-center text-lg">
                          {result.position}
                        </Badge>
                        <div>
                          <div className="text-white font-medium">{result.driver}</div>
                          <div className="text-gray-400 text-sm">{result.team}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        {/* Tyre Indicator */}
                        <div className="flex items-center gap-2">
                          <div className={`w-4 h-4 rounded-full ${getTyreColor(result.tyres)}`}></div>
                          <span className="text-xs text-gray-400">{result.pitStops} pit</span>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-white font-mono">{formatGap(result.gap)}</div>
                          {raceStatus === 'racing' && (
                            <div className="text-gray-400 text-sm">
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