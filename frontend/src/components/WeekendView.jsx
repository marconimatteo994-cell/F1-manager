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
  const [trackConditions, setTrackConditions] = useState({
    weather: 'sunny', 
    temperature: 28,
    trackTemp: 35,
    humidity: 45,
    windSpeed: 12,
    gripLevel: 95
  });
  const [telemetryData, setTelemetryData] = useState({});
  const [liveCommentary, setLiveCommentary] = useState([]);
  const [driverMoods, setDriverMoods] = useState({});

  const currentCircuit = F1_CIRCUITS_2025[gameState.currentRound - 1] || F1_CIRCUITS_2025[0];
  const isSprintWeekend = [2, 5, 8, 11, 14, 17, 20, 23].includes(gameState.currentRound);

  // Commenti in tempo reale per realism estremo
  const commentaryTemplates = {
    sectorImprovement: [
      "Settore fenomenale di {driver}! Guadagna 3 decimi!",
      "{driver} vola nel primo settore! Prestazione incredibile!",
      "Tempi da pole per {driver} in quel settore!",
      "{driver} trova il limite perfetto, settore strepitoso!"
    ],
    weather: [
      "Le condizioni stanno cambiando rapidamente in pista!",
      "I piloti devono adattare lo stile di guida a questo grip!",
      "Temperature in salita, le gomme iniziano a soffrire!",
      "Attenzione al vento in curva 3, sta influenzando l'aerodinamica!"
    ],
    incidents: [
      "{driver} va largo alla chicane! Perde tempo prezioso!",
      "Bloccaggio delle ruote per {driver}! Le gomme ne risentono!",
      "{driver} in difficoltà con il sottosterzo oggi!",
      "Problema di surriscaldamento per {driver}!"
    ],
    general: [
      "Battaglia serrata per la pole position!",
      "Le Mercedes mostrano velocità di punta superiore!",
      "Red Bull dominante in questo settore tecnico!",
      "Ferrari in difficoltà con questo assetto!"
    ]
  };

  // Umori realistici dei piloti
  const generateDriverMood = (driver, performance) => {
    const moods = {
      excellent: { emoji: '😤', text: 'Determinato', color: 'text-green-400' },
      good: { emoji: '😊', text: 'Fiducioso', color: 'text-blue-400' },
      neutral: { emoji: '😐', text: 'Concentrato', color: 'text-yellow-400' },
      frustrated: { emoji: '😠', text: 'Frustrato', color: 'text-orange-400' },
      angry: { emoji: '😡', text: 'Arrabbiato', color: 'text-red-400' }
    };

    if (performance >= 90) return moods.excellent;
    if (performance >= 75) return moods.good;
    if (performance >= 50) return moods.neutral;
    if (performance >= 25) return moods.frustrated;
    return moods.angry;
  };

  const addCommentary = (template, driver = null) => {
    const templates = commentaryTemplates[template] || [template];
    const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
    const message = driver ? randomTemplate.replace('{driver}', driver) : randomTemplate;
    
    const newCommentary = {
      id: Date.now(),
      message,
      time: new Date().toLocaleTimeString(),
      type: template
    };
    
    setLiveCommentary(prev => [newCommentary, ...prev.slice(0, 9)]);
  };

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
    setLiveCommentary([]);
    setSessionFlags({ current: 'green', message: '🟢 Sessione iniziata!', duration: 0 });
    
    addCommentary('general');
    generateWeatherConditions();
    
    let participatingDrivers = [...F1_DRIVERS_2024];
    
    if (sessionId === 'q2' && sessionResults['q1']) {
      participatingDrivers = sessionResults['q1'].slice(0, 15).map(result => 
        F1_DRIVERS_2024.find(d => d.name === result.driver)
      );
    } else if (sessionId === 'q3' && sessionResults['q2']) {
      participatingDrivers = sessionResults['q2'].slice(0, 10).map(result => 
        F1_DRIVERS_2024.find(d => d.name === result.driver)
      );
    }
    
    const initialData = participatingDrivers.map((driver, index) => ({
      position: index + 1,
      driver: driver.name,
      team: driver.team,
      lapTime: null,
      gap: 0,
      sector1: null,
      sector2: null,
      sector3: null,
      sector1Time: null,
      sector2Time: null,  
      sector3Time: null,
      sector1Color: generateSectorColor(),
      sector2Color: generateSectorColor(),  
      sector3Color: generateSectorColor(),
      currentSector: 0,
      isRunning: false,
      incident: false,
      telemetry: {
        maxSpeed: 0,
        avgSpeed: 0,
        topSpeed: 280 + Math.random() * 40,
        fuelLoad: 100 - Math.random() * 10,
        tyreWear: Math.random() * 5,
        engineTemp: 85 + Math.random() * 15,
        brakeTemp: 200 + Math.random() * 100,
        downforce: 'medium',
        drsUsage: Math.random() * 30
      },
      issues: {
        understeer: Math.random() > 0.8,
        oversteer: Math.random() > 0.85,
        lockup: false,
        flatSpot: false,
        gearboxIssue: Math.random() > 0.95,
        engineProblem: Math.random() > 0.97
      },
      mood: generateDriverMood(driver, driver.rating)
    }));
    
    // Genera umori iniziali
    const moods = {};
    initialData.forEach(driver => {
      moods[driver.driver] = driver.mood;
    });
    setDriverMoods(moods);
    
    setLiveSessionData(initialData);

    const totalTime = 120000;
    const updateInterval = 100; // Più fluido
    const totalUpdates = totalTime / updateInterval;

    for (let i = 0; i <= totalUpdates; i++) {
      const progress = (i / totalUpdates) * 100;
      setSessionProgress(progress);
      
      if (i % 50 === 0) {
        updateWeatherConditions();
        if (Math.random() > 0.7) addCommentary('weather');
      }
      
      if (i % 25 === 0) handleSessionFlags(i, totalUpdates);
      if (i % 3 === 0) updateDriverSectorsDetailed(initialData, i, totalUpdates);
      
      await new Promise(resolve => setTimeout(resolve, updateInterval));
    }

    const results = generateDetailedResults(sessionId, initialData);
    setSessionResults(prev => ({ ...prev, [sessionId]: results }));
    setIsSessionRunning(false);
    setSessionFlags({ current: 'green', message: '🏁 Sessione completata!', duration: 0 });
    addCommentary('general');
  };

  const generateWeatherConditions = () => {
    const weather = ['sunny', 'cloudy', 'light-rain', 'heavy-rain'][Math.floor(Math.random() * 4)];
    setTrackConditions({
      weather,
      temperature: weather === 'heavy-rain' ? 18 + Math.random() * 8 : 25 + Math.random() * 15,
      trackTemp: weather === 'heavy-rain' ? 22 + Math.random() * 8 : 30 + Math.random() * 20,
      humidity: weather.includes('rain') ? 80 + Math.random() * 20 : 30 + Math.random() * 40,
      windSpeed: 8 + Math.random() * 15,
      gripLevel: weather === 'sunny' ? 95 + Math.random() * 5 : 
                weather === 'cloudy' ? 90 + Math.random() * 8 :
                weather === 'light-rain' ? 70 + Math.random() * 15 : 45 + Math.random() * 20
    });
  };

  const updateWeatherConditions = () => {
    setTrackConditions(prev => ({
      ...prev,
      temperature: Math.max(15, Math.min(45, prev.temperature + (Math.random() - 0.5) * 2)),
      trackTemp: Math.max(20, Math.min(60, prev.trackTemp + (Math.random() - 0.5) * 3)),
      humidity: Math.max(20, Math.min(100, prev.humidity + (Math.random() - 0.5) * 5)),
      windSpeed: Math.max(5, Math.min(25, prev.windSpeed + (Math.random() - 0.5) * 3)),
      gripLevel: Math.max(40, Math.min(100, prev.gripLevel + (Math.random() - 0.5) * 2))
    }));
  };

  const handleSessionFlags = (currentUpdate, totalUpdates) => {
    if (sessionFlags.duration > 0) {
      setSessionFlags(prev => ({ ...prev, duration: prev.duration - 1 }));
      return;
    }

    if (sessionFlags.current === 'green' && Math.random() > 0.94) {
      const flagType = Math.random();
      
      if (flagType > 0.5) {
        setSessionFlags({
          current: 'yellow',
          message: '🟡 BANDIERA GIALLA - Detriti in pista settore 2!',
          duration: 20
        });
        addCommentary('incidents');
      } else if (flagType > 0.8) {
        setSessionFlags({
          current: 'red',
          message: '🔴 BANDIERA ROSSA - Grave incidente alla chicane!',
          duration: 35
        });
        addCommentary('incidents');
      }
    } else if (sessionFlags.current !== 'green' && sessionFlags.duration === 0) {
      setSessionFlags({
        current: 'green',
        message: '🟢 Bandiera verde - Pista libera, sessione ripresa!',
        duration: 0
      });
    }
  };

  const updateDriverSectorsDetailed = (drivers, currentUpdate, totalUpdates) => {
    const updatedData = drivers.map(driver => {
      const progressFactor = currentUpdate / totalUpdates;
      const driverSpeed = 0.7 + Math.random() * 0.6;
      const adjustedProgress = progressFactor * driverSpeed;
      
      let newDriver = { ...driver };
      
      if (sessionFlags.current === 'red') return newDriver;
      
      // Gestione problemi con commenti
      if (Math.random() > 0.996 && !newDriver.incident) {
        const problemType = Math.random();
        if (problemType > 0.7) {
          newDriver.issues.lockup = true;
          newDriver.telemetry.brakeTemp += 50;
          addCommentary('incidents', newDriver.driver);
          // Aggiorna umore
          setDriverMoods(prev => ({
            ...prev,
            [newDriver.driver]: generateDriverMood(newDriver, 40)
          }));
        } else if (problemType > 0.4) {
          newDriver.issues.understeer = true;
          addCommentary('incidents', newDriver.driver);
        } else {
          newDriver.incident = true;
          newDriver.isRunning = false;
          addCommentary('incidents', newDriver.driver);
        }
      }
      
      if (!newDriver.incident) {
        newDriver.telemetry = {
          ...newDriver.telemetry,
          maxSpeed: Math.min(newDriver.telemetry.topSpeed, 
            newDriver.telemetry.maxSpeed + Math.random() * 20),
          fuelLoad: Math.max(85, newDriver.telemetry.fuelLoad - 0.1),
          tyreWear: Math.min(100, newDriver.telemetry.tyreWear + 0.05),
          engineTemp: Math.max(85, Math.min(110, 
            newDriver.telemetry.engineTemp + (Math.random() - 0.5) * 5)),
          brakeTemp: Math.max(180, Math.min(350, 
            newDriver.telemetry.brakeTemp + (Math.random() - 0.5) * 20))
        };

        // Settore 1: si accende al 18% 
        if (adjustedProgress > 0.18 && !newDriver.sector1 && newDriver.currentSector < 1) {
          const baseTime = 28000 + Math.random() * 3000;
          const weatherPenalty = trackConditions.gripLevel < 80 ? 1000 + Math.random() * 2000 : 0;
          newDriver.sector1 = newDriver.sector1Color;
          newDriver.sector1Time = baseTime + weatherPenalty;
          newDriver.currentSector = 1;
          newDriver.isRunning = true;
          newDriver.telemetry.maxSpeed = 280 + Math.random() * 40;
          
          // Commento per settori eccellenti
          if (newDriver.sector1Color === 'purple' && Math.random() > 0.7) {
            addCommentary('sectorImprovement', newDriver.driver);
          }
        }
        
        // Settore 2: si accende al 52%
        if (adjustedProgress > 0.52 && !newDriver.sector2 && newDriver.currentSector < 2) {
          const baseTime = 32000 + Math.random() * 4000;
          const weatherPenalty = trackConditions.gripLevel < 80 ? 1200 + Math.random() * 2500 : 0;
          newDriver.sector2 = newDriver.sector2Color;
          newDriver.sector2Time = baseTime + weatherPenalty;
          newDriver.currentSector = 2;
          newDriver.telemetry.maxSpeed = Math.max(newDriver.telemetry.maxSpeed, 300 + Math.random() * 30);
          
          if (newDriver.sector2Color === 'purple' && Math.random() > 0.7) {
            addCommentary('sectorImprovement', newDriver.driver);
          }
        }
        
        // Settore 3: si accende al 82%
        if (adjustedProgress > 0.82 && !newDriver.sector3 && newDriver.currentSector < 3) {
          const baseTime = 30000 + Math.random() * 3500;
          const weatherPenalty = trackConditions.gripLevel < 80 ? 800 + Math.random() * 1800 : 0;
          newDriver.sector3 = newDriver.sector3Color;
          newDriver.sector3Time = baseTime + weatherPenalty;
          newDriver.currentSector = 3;
          
          const totalTime = (newDriver.sector1Time || 30000) + 
                           (newDriver.sector2Time || 34000) + 
                           (newDriver.sector3Time || 32000);
          newDriver.lapTime = totalTime;
          newDriver.isRunning = false;
          newDriver.telemetry.avgSpeed = (currentCircuit.length * 3600) / (totalTime / 1000);
          
          if (newDriver.sector3Color === 'purple' && Math.random() > 0.7) {
            addCommentary('sectorImprovement', newDriver.driver);
          }
          
          // Aggiorna umore in base alla prestazione
          const performance = (96000 - totalTime) / 600; // Stima performance
          setDriverMoods(prev => ({
            ...prev,
            [newDriver.driver]: generateDriverMood(newDriver, Math.max(0, Math.min(100, performance)))
          }));
        }
      }
      
      return newDriver;
    });
    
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
    
    const playerDrivers = sortedData.filter(d => 
      [gameState.playerTeam?.driver1?.name, gameState.playerTeam?.driver2?.name].includes(d.driver)
    );
    if (playerDrivers.length > 0) {
      setTelemetryData(playerDrivers[0].telemetry);
    }
  };

  const generateSectorColor = () => {
    const rand = Math.random();
    if (rand > 0.7) return 'purple';
    if (rand > 0.4) return 'green';  
    return 'yellow';
  };

  const generateDetailedResults = (sessionId, liveData) => {
    const finalResults = liveData.map(driver => ({
      ...driver,
      sector1: driver.sector1 || 'gray',
      sector2: driver.sector2 || 'gray', 
      sector3: driver.sector3 || 'gray',
      sector1Time: driver.sector1Time || 30000 + Math.random() * 3000,
      sector2Time: driver.sector2Time || 34000 + Math.random() * 4000,
      sector3Time: driver.sector3Time || 32000 + Math.random() * 3000,
      lapTime: driver.lapTime || 95000 + Math.random() * 5000
    })).sort((a, b) => a.lapTime - b.lapTime).map((driver, index) => ({
      ...driver,
      position: index + 1,
      gap: index === 0 ? 0 : driver.lapTime - liveData[0]?.lapTime || 0
    }));

    if (sessionId === 'q1') {
      console.log('🏁 Q1 COMPLETATO: Eliminati ultimi 5 piloti');
      addCommentary('general');
    } else if (sessionId === 'q2') {
      console.log('🏁 Q2 COMPLETATO: Eliminati altri 5 piloti');
      addCommentary('general');
    } else if (sessionId === 'q3') {
      console.log(`🏆 POLE POSITION: ${finalResults[0]?.driver}! Tempo: ${formatTime(finalResults[0]?.lapTime)}`);
      addCommentary(`${finalResults[0]?.driver} conquista una pole position straordinaria!`);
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

  const formatSectorTime = (ms) => {
    if (!ms) return '--.---';
    const seconds = Math.floor(ms / 1000);
    const milliseconds = ms % 1000;
    return `${seconds}.${milliseconds.toString().padStart(3, '0')}`;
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

  const getWeatherIcon = () => {
    switch (trackConditions.weather) {
      case 'sunny': return '☀️';
      case 'cloudy': return '☁️';
      case 'light-rain': return '🌦️';
      case 'heavy-rain': return '🌧️';
      default: return '☀️';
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
        {/* Header Migliorato */}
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
            
            {/* Condizioni Dettagliate */}
            <div className="mt-3 flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{getWeatherIcon()}</span>
                <div>
                  <div className="text-white font-bold">{trackConditions.temperature.toFixed(1)}°C</div>
                  <div className="text-gray-400">Aria</div>
                </div>
              </div>
              <div>
                <div className="text-white font-bold">{trackConditions.trackTemp.toFixed(1)}°C</div>
                <div className="text-gray-400">Pista</div>
              </div>
              <div>
                <div className={`font-bold ${trackConditions.gripLevel > 90 ? 'text-green-400' : trackConditions.gripLevel > 70 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {trackConditions.gripLevel.toFixed(1)}%
                </div>
                <div className="text-gray-400">Grip</div>
              </div>
              <div>
                <div className="text-white font-bold">{trackConditions.windSpeed.toFixed(1)} km/h</div>
                <div className="text-gray-400">Vento</div>
              </div>
            </div>

            {isSprintWeekend && (
              <Badge variant="destructive" className="mt-2 text-lg px-3 py-1">Weekend Sprint</Badge>
            )}
            
            {sessionFlags.message && isSessionRunning && (
              <div className="mt-3 p-3 bg-black/60 border border-white/20 rounded">
                <p className="text-white font-bold">{sessionFlags.message}</p>
                {sessionFlags.duration > 0 && (
                  <p className="text-gray-400 text-sm">Durata: {Math.ceil(sessionFlags.duration / 10)} secondi rimanenti</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Session Control */}
          <div className="space-y-6">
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

            {/* Commenti Live */}
            <Card className="bg-black/60 backdrop-blur-lg border-purple-500/40">
              <CardHeader>
                <CardTitle className="text-white text-lg flex items-center gap-2">
                  🎙️ Commenti Live
                  {isSessionRunning && <Badge variant="destructive" className="animate-pulse text-xs">LIVE</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {liveCommentary.length === 0 ? (
                    <p className="text-gray-400 text-sm">In attesa di commenti...</p>
                  ) : (
                    liveCommentary.map((comment) => (
                      <div key={comment.id} className="text-xs p-2 bg-gray-800/40 rounded">
                        <div className="flex justify-between mb-1">
                          <span className="text-purple-400 font-bold">🎙️ Telecronista</span>
                          <span className="text-gray-400">{comment.time}</span>
                        </div>
                        <div className="text-white font-medium">{comment.message}</div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Telemetria Live */}
            {Object.keys(telemetryData).length > 0 && (
              <Card className="bg-black/60 backdrop-blur-lg border-cyan-500/40">
                <CardHeader>
                  <CardTitle className="text-white text-lg">📡 Telemetria</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <div className="text-gray-400">Vel. Max</div>
                      <div className="text-cyan-400 font-bold">{telemetryData.maxSpeed?.toFixed(0)} km/h</div>
                    </div>
                    <div>
                      <div className="text-gray-400">Carburante</div>
                      <div className="text-cyan-400 font-bold">{telemetryData.fuelLoad?.toFixed(1)}%</div>
                    </div>
                    <div>
                      <div className="text-gray-400">Temp. Motore</div>
                      <div className={`font-bold ${telemetryData.engineTemp > 105 ? 'text-red-400' : 'text-cyan-400'}`}>
                        {telemetryData.engineTemp?.toFixed(0)}°C
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-400">Temp. Freni</div>
                      <div className={`font-bold ${telemetryData.brakeTemp > 300 ? 'text-red-400' : 'text-cyan-400'}`}>
                        {telemetryData.brakeTemp?.toFixed(0)}°C
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Session Navigation */}
            <Card className="bg-black/60 backdrop-blur-lg border-blue-500/40">
              <CardHeader>
                <CardTitle className="text-white text-lg">Sessioni</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {sessions.map((session) => (
                    <Button
                      key={session.id}
                      onClick={() => setCurrentSession(session.id)}
                      variant={currentSession === session.id ? "default" : "outline"}
                      className="w-full justify-start text-left py-2 text-sm"
                      disabled={session.id === 'race' && !sessionResults['q3']}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="font-medium">{session.name}</span>
                        {sessionResults[session.id] && (
                          <Badge variant="secondary" className="ml-2 text-xs">✅</Badge>
                        )}
                      </div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Risultati con Settori Giganti */}
          <div className="lg:col-span-3">
            <Card className="bg-black/60 backdrop-blur-lg border-yellow-500/40">
              <CardHeader>
                <CardTitle className="text-white text-xl flex items-center gap-3">
                  📊 Risultati Dettagliati - {currentSessionData?.name}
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
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {/* Header migliorato */}
                    <div className="grid grid-cols-12 gap-2 p-2 bg-gray-700/20 rounded text-xs font-bold text-gray-400">
                      <div className="col-span-1">POS</div>
                      <div className="col-span-2">PILOTA</div>
                      <div className="col-span-1">UMORE</div>
                      <div className="col-span-2">S1</div>
                      <div className="col-span-2">S2</div> 
                      <div className="col-span-2">S3</div>
                      <div className="col-span-2">TEMPO/GAP</div>
                    </div>
                    
                    {displayData.map((result, index) => (
                      <div
                        key={result.driver}
                        className={`grid grid-cols-12 gap-2 items-center p-3 rounded-lg border transition-all ${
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
                        {/* Position */}
                        <div className="col-span-1">
                          <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">
                            {result.position}
                          </Badge>
                        </div>
                        
                        {/* Driver Info */}
                        <div className="col-span-2">
                          <div className="text-white font-bold text-sm">{result.driver}</div>
                          <div className="text-gray-300 text-xs">{result.team}</div>
                          <div className="flex gap-1 mt-1">
                            {result.isRunning && (
                              <Badge variant="destructive" className="text-xs animate-pulse">IN PISTA</Badge>
                            )}
                            {result.incident && (
                              <Badge variant="destructive" className="text-xs">💥</Badge>
                            )}
                          </div>
                        </div>
                        
                        {/* Umore Pilota */}
                        <div className="col-span-1">
                          <div className="text-center">
                            <div className="text-lg">{driverMoods[result.driver]?.emoji || '😐'}</div>
                            <div className={`text-xs ${driverMoods[result.driver]?.color || 'text-gray-400'}`}>
                              {driverMoods[result.driver]?.text || 'Neutro'}
                            </div>
                          </div>
                        </div>
                        
                        {/* Settore 1 GIGANTE */}
                        <div className="col-span-2">
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-lg ${getSectorColor(result.sector1)} border-2 border-white/30 shadow-lg ${
                              result.currentSector === 1 && result.isRunning ? 'animate-pulse shadow-white/50' : ''
                            }`}></div>
                            <div className="text-xs">
                              <div className="text-white font-mono font-bold">{formatSectorTime(result.sector1Time)}</div>
                              {result.telemetry?.maxSpeed && (
                                <div className="text-gray-400">{result.telemetry.maxSpeed.toFixed(0)} km/h</div>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {/* Settore 2 GIGANTE */}
                        <div className="col-span-2">
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-lg ${getSectorColor(result.sector2)} border-2 border-white/30 shadow-lg ${
                              result.currentSector === 2 && result.isRunning ? 'animate-pulse shadow-white/50' : ''
                            }`}></div>
                            <div className="text-xs">
                              <div className="text-white font-mono font-bold">{formatSectorTime(result.sector2Time)}</div>
                              {result.telemetry?.avgSpeed && (
                                <div className="text-gray-400">{result.telemetry.avgSpeed.toFixed(0)} km/h</div>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {/* Settore 3 GIGANTE */}
                        <div className="col-span-2">
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-lg ${getSectorColor(result.sector3)} border-2 border-white/30 shadow-lg ${
                              result.currentSector === 3 && result.isRunning ? 'animate-pulse shadow-white/50' : ''
                            }`}></div>
                            <div className="text-xs">
                              <div className="text-white font-mono font-bold">{formatSectorTime(result.sector3Time)}</div>
                              {result.telemetry?.tyreWear && (
                                <div className="text-gray-400">Gomme: {result.telemetry.tyreWear.toFixed(1)}%</div>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {/* Total Time & Gap */}
                        <div className="col-span-2 text-right">
                          <div className="text-white font-mono text-lg font-bold">
                            {result.incident ? 'DNF' : formatTime(result.lapTime)}
                          </div>
                          <div className="text-gray-400 text-sm font-mono">{formatGap(result.gap)}</div>
                          {/* Badges speciali */}
                          {currentSession === 'q3' && index === 0 && !isSessionRunning && (
                            <Badge className="bg-yellow-500 text-black font-bold text-xs mt-1">🏆 POLE</Badge>
                          )}
                          {((currentSession === 'q1' || currentSession === 'q2') && index >= displayData.length - 5) && !isSessionRunning && (
                            <Badge variant="destructive" className="text-xs mt-1">❌ ELIMINATO</Badge>
                          )}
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