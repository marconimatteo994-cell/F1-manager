import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { Slider } from './ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { F1_CIRCUITS_2025, F1_DRIVERS_2024, F1_TEAMS_2024 } from '../data/mock';
import DriverManagement from './DriverManagement';

const Dashboard = ({ gameState, onNavigateToWeekend, onNavigateToRace }) => {
  const [activeTab, setActiveTab] = useState('finance');
  const [carSetup, setCarSetup] = useState({
    frontWing: 7,
    rearWing: 9,
    suspension: 'medium',
    differential: 'balanced',
    brakeBalance: 52,
    tyreStrategy: 'medium-hard',
    // Assetto ultra-realistico F1
    frontSuspension: {
      heave: 85, // 0-100mm
      pitch: 12, // 0-30mm
      roll: 8   // 0-20mm
    },
    rearSuspension: {
      heave: 92,
      pitch: 15,
      roll: 6
    },
    aerodynamics: {
      frontFlap: 15, // 0-25 gradi
      rearFlap: 8,   // 0-15 gradi
      diffuser: 75,  // 0-100% apertura
      sidepods: 'medium' // low, medium, high cooling
    },
    engine: {
      fuelMix: 'lean', // lean, standard, rich
      ers: 'aggressive', // conservative, balanced, aggressive
      deployment: 85, // 0-100% per giro
      harvesting: 65  // 0-100% efficienza
    },
    gearbox: {
      ratios: [2.8, 2.1, 1.7, 1.4, 1.2, 1.05, 0.9, 0.8], // 8 rapporti
      differential: {
        entry: 45, // 0-100% locked on entry
        mid: 35,   // 0-100% locked mid corner
        exit: 55   // 0-100% locked on exit
      }
    },
    brakes: {
      balance: 52,     // 45-60% front
      pressure: 1050,  // 900-1200 bar
      cooling: 'medium', // low, medium, high
      bias: 2.5       // 0-5.0
    }
  });

  const formatCurrency = (amount) => {
    return `€${(amount / 1000000).toFixed(1)}M`;
  };

  const getCurrentCircuit = () => {
    return F1_CIRCUITS_2025[gameState.currentRound - 1] || F1_CIRCUITS_2025[0];
  };

  // Classifica con tutti a 0 punti all'inizio
  const mockChampionshipStandings = {
    drivers: F1_DRIVERS_2024.slice(0, 20).map((driver, index) => ({
      ...driver,
      points: 0, // Tutti a 0 punti
      position: index + 1
    })),
    constructors: F1_TEAMS_2024.slice(0, 10).map((team, index) => ({
      ...team,
      points: 0, // Tutti a 0 punti
      position: index + 1
    }))
  };

  // Calcola impatto assetto sulla prestazione
  const getSetupImpact = () => {
    const circuit = getCurrentCircuit();
    let impact = {
      topSpeed: 0,
      cornering: 0,
      braking: 0,
      acceleration: 0,
      tyreWear: 0,
      fuel: 0
    };

    // Impatto aerodinamica
    const totalDownforce = carSetup.frontWing + carSetup.rearWing;
    if (circuit.type === 'permanente' && circuit.length > 5.5) {
      // Circuiti veloci - meno ala
      impact.topSpeed = (15 - totalDownforce) * 2;
      impact.cornering = (totalDownforce - 12) * 1.5;
    } else {
      // Circuiti lenti - più ala  
      impact.cornering = (totalDownforce - 10) * 2;
      impact.topSpeed = (12 - totalDownforce) * 1.5;
    }

    // Impatto sospensioni
    const suspStiffness = (carSetup.frontSuspension.heave + carSetup.rearSuspension.heave) / 2;
    impact.cornering += (suspStiffness - 85) * 0.3;
    impact.tyreWear += (100 - suspStiffness) * 0.2;

    // Impatto freni
    impact.braking += (carSetup.brakes.pressure - 1000) * 0.1;
    impact.tyreWear += Math.abs(carSetup.brakes.balance - 52) * 0.4;

    // Impatto motore
    if (carSetup.engine.fuelMix === 'rich') {
      impact.acceleration += 5;
      impact.fuel -= 8;
    } else if (carSetup.engine.fuelMix === 'lean') {
      impact.acceleration -= 3;
      impact.fuel += 6;
    }

    return impact;
  };

  const setupImpact = getSetupImpact();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">{gameState.playerTeam?.name}</h1>
            <p className="text-gray-400">Formula 1 • Stagione 2025 • Round {gameState.currentRound}/24</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-400">Budget Rimanente</div>
            <div className="text-2xl font-bold text-green-400">{formatCurrency(gameState.budget)}</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-5 bg-black/40">
                <TabsTrigger value="finance" className="text-white">Finanze</TabsTrigger>
                <TabsTrigger value="championship" className="text-white">Campionato</TabsTrigger>
                <TabsTrigger value="calendar" className="text-white">Calendario</TabsTrigger>
                <TabsTrigger value="next-race" className="text-white">Prossima Gara</TabsTrigger>
                <TabsTrigger value="drivers" className="text-white">Piloti</TabsTrigger>
              </TabsList>

              <TabsContent value="finance" className="space-y-4">
                <Card className="bg-black/40 backdrop-blur-lg border-green-500/30">
                  <CardHeader>
                    <CardTitle className="text-white">Situazione Finanziaria</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-400">Budget Totale</div>
                        <div className="text-xl font-bold text-white">{formatCurrency(120000000)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-400">Sponsor Principale</div>
                        <div className="text-xl font-bold text-green-400">
                          {gameState.playerTeam?.sponsor?.name}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Piloti</span>
                        <span className="text-red-400">
                          -{formatCurrency((gameState.playerTeam?.driver1?.salary || 0) + (gameState.playerTeam?.driver2?.salary || 0))}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Team Principal</span>
                        <span className="text-red-400">-{formatCurrency(gameState.playerTeam?.teamPrincipal?.salary || 0)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Sviluppo Auto</span>
                        <span className="text-red-400">-€15.2M</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="championship" className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="bg-black/40 backdrop-blur-lg border-yellow-500/30">
                    <CardHeader>
                      <CardTitle className="text-white">Classifica Piloti</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {mockChampionshipStandings.drivers.slice(0, 10).map((driver) => (
                          <div key={driver.id} className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                                {driver.position}
                              </Badge>
                              <span className="text-white">{driver.name}</span>
                            </div>
                            <span className="text-yellow-400 font-bold">{driver.points} pts</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-black/40 backdrop-blur-lg border-blue-500/30">
                    <CardHeader>
                      <CardTitle className="text-white">Classifica Costruttori</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {mockChampionshipStandings.constructors.slice(0, 10).map((team) => (
                          <div key={team.id} className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                                {team.position}
                              </Badge>
                              <span className="text-white text-sm">{team.name}</span>
                            </div>
                            <span className="text-blue-400 font-bold">{team.points} pts</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="calendar" className="space-y-4">
                <Card className="bg-black/40 backdrop-blur-lg border-purple-500/30">
                  <CardHeader>
                    <CardTitle className="text-white">Calendario 2025</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-2 max-h-96 overflow-y-auto">
                      {F1_CIRCUITS_2025.map((circuit, index) => (
                        <div key={circuit.id} className={`flex justify-between items-center p-2 rounded ${
                          index + 1 === gameState.currentRound ? 'bg-red-500/20 border border-red-500/50' : 'bg-gray-800/20'
                        }`}>
                          <div>
                            <div className="text-white font-medium">R{index + 1} • {circuit.name}</div>
                            <div className="text-sm text-gray-400">{circuit.country}</div>
                          </div>
                          <div className="text-right">
                            {index + 1 < gameState.currentRound && (
                              <Badge variant="outline" className="text-green-400 border-green-400">Completato</Badge>
                            )}
                            {index + 1 === gameState.currentRound && (
                              <Badge variant="destructive">Prossimo</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="next-race" className="space-y-4">
                <Card className="bg-black/40 backdrop-blur-lg border-red-500/30">
                  <CardHeader>
                    <CardTitle className="text-white">Prossimo Weekend</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-white">{getCurrentCircuit().name}</h3>
                      <p className="text-gray-400">{getCurrentCircuit().country}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-400">Lunghezza</div>
                        <div className="text-white">{getCurrentCircuit().length} km</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-400">Giri</div>
                        <div className="text-white">{getCurrentCircuit().laps}</div>
                      </div>
                    </div>
                    <Button 
                      onClick={onNavigateToWeekend}
                      className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800"
                    >
                      Vai al Weekend
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="drivers" className="space-y-4">
                <DriverManagement 
                  gameState={gameState}
                  onDriverChange={(changeData) => {
                    console.log('Driver change:', changeData);
                  }}
                />
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Enhanced Setup */}
          <div className="space-y-6">
            <Card className="bg-black/40 backdrop-blur-lg border-blue-500/30">
              <CardHeader>
                <CardTitle className="text-white">Prestazione Auto</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-400">Velocità</span>
                    <span className={`font-bold ${setupImpact.topSpeed >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {82 + Math.round(setupImpact.topSpeed)}/100 {setupImpact.topSpeed >= 0 ? '↗' : '↘'}
                    </span>
                  </div>
                  <Progress value={Math.max(0, Math.min(100, 82 + setupImpact.topSpeed))} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-400">Aerodinamica</span>
                    <span className={`font-bold ${setupImpact.cornering >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {78 + Math.round(setupImpact.cornering)}/100 {setupImpact.cornering >= 0 ? '↗' : '↘'}
                    </span>
                  </div>
                  <Progress value={Math.max(0, Math.min(100, 78 + setupImpact.cornering))} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-400">Affidabilità</span>
                    <span className="text-white">85/100</span>
                  </div>
                  <Progress value={85} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-400">Consumo Carburante</span>
                    <span className={`font-bold ${setupImpact.fuel >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {setupImpact.fuel >= 0 ? 'Efficiente' : 'Alto'} {setupImpact.fuel >= 0 ? '💡' : '⚠️'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-black/40 backdrop-blur-lg border-green-500/30">
              <CardHeader>
                <CardTitle className="text-white">Prestazione Piloti</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-white font-medium">{gameState.playerTeam?.driver1?.name}</div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-400">Rating</span>
                    <span className="text-white">{gameState.playerTeam?.driver1?.rating}/100</span>
                  </div>
                  <Progress value={gameState.playerTeam?.driver1?.rating} className="h-2" />
                </div>
                <div>
                  <div className="text-white font-medium">{gameState.playerTeam?.driver2?.name}</div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-400">Rating</span>
                    <span className="text-white">{gameState.playerTeam?.driver2?.rating}/100</span>
                  </div>
                  <Progress value={gameState.playerTeam?.driver2?.rating} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Assetto Ultra-Realistico */}
            <Card className="bg-black/40 backdrop-blur-lg border-yellow-500/30">
              <CardHeader>
                <CardTitle className="text-white">🔧 Assetto F1 Professionale</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Aerodinamica */}
                <div className="space-y-3">
                  <h4 className="text-yellow-400 font-bold">🌪️ Aerodinamica</h4>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-400">Ala Anteriore</span>
                      <span className="text-white">{carSetup.frontWing}/15</span>
                    </div>
                    <Slider 
                      value={[carSetup.frontWing]} 
                      onValueChange={(value) => setCarSetup(prev => ({...prev, frontWing: value[0]}))}
                      max={15} min={1} step={1} className="h-2" 
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-400">Ala Posteriore</span>
                      <span className="text-white">{carSetup.rearWing}/15</span>
                    </div>
                    <Slider 
                      value={[carSetup.rearWing]} 
                      onValueChange={(value) => setCarSetup(prev => ({...prev, rearWing: value[0]}))}
                      max={15} min={1} step={1} className="h-2" 
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-400">Diffusore</span>
                      <span className="text-white">{carSetup.aerodynamics.diffuser}%</span>
                    </div>
                    <Slider 
                      value={[carSetup.aerodynamics.diffuser]} 
                      onValueChange={(value) => setCarSetup(prev => ({...prev, aerodynamics: {...prev.aerodynamics, diffuser: value[0]}}))}
                      max={100} min={0} step={5} className="h-2" 
                    />
                  </div>
                </div>

                {/* Sospensioni */}
                <div className="space-y-3">
                  <h4 className="text-blue-400 font-bold">🔩 Sospensioni</h4>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-400">Heave Anteriore</span>
                      <span className="text-white">{carSetup.frontSuspension.heave}mm</span>
                    </div>
                    <Slider 
                      value={[carSetup.frontSuspension.heave]} 
                      onValueChange={(value) => setCarSetup(prev => ({...prev, frontSuspension: {...prev.frontSuspension, heave: value[0]}}))}
                      max={100} min={0} step={5} className="h-2" 
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-400">Heave Posteriore</span>
                      <span className="text-white">{carSetup.rearSuspension.heave}mm</span>
                    </div>
                    <Slider 
                      value={[carSetup.rearSuspension.heave]} 
                      onValueChange={(value) => setCarSetup(prev => ({...prev, rearSuspension: {...prev.rearSuspension, heave: value[0]}}))}
                      max={100} min={0} step={5} className="h-2" 
                    />
                  </div>
                </div>

                {/* Freni */}
                <div className="space-y-3">
                  <h4 className="text-red-400 font-bold">🔥 Freni</h4>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-400">Bilanciamento</span>
                      <span className="text-white">{carSetup.brakes.balance}%</span>
                    </div>
                    <Slider 
                      value={[carSetup.brakes.balance]} 
                      onValueChange={(value) => setCarSetup(prev => ({...prev, brakes: {...prev.brakes, balance: value[0]}}))}
                      max={60} min={45} step={1} className="h-2" 
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-400">Pressione</span>
                      <span className="text-white">{carSetup.brakes.pressure} bar</span>
                    </div>
                    <Slider 
                      value={[carSetup.brakes.pressure]} 
                      onValueChange={(value) => setCarSetup(prev => ({...prev, brakes: {...prev.brakes, pressure: value[0]}}))}
                      max={1200} min={900} step={25} className="h-2" 
                    />
                  </div>
                </div>

                {/* Motore */}
                <div className="space-y-3">
                  <h4 className="text-green-400 font-bold">⚡ Unità di Potenza</h4>
                  <div>
                    <Select onValueChange={(value) => setCarSetup(prev => ({...prev, engine: {...prev.engine, fuelMix: value}}))}>
                      <SelectTrigger className="bg-black/20 border-gray-600 text-white">
                        <SelectValue placeholder={`Mappa: ${carSetup.engine.fuelMix}`} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lean">Lean (Risparmio)</SelectItem>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="rich">Rich (Prestazione)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-400">Deploy ERS</span>
                      <span className="text-white">{carSetup.engine.deployment}%</span>
                    </div>
                    <Slider 
                      value={[carSetup.engine.deployment]} 
                      onValueChange={(value) => setCarSetup(prev => ({...prev, engine: {...prev.engine, deployment: value[0]}}))}
                      max={100} min={0} step={5} className="h-2" 
                    />
                  </div>
                </div>

                {/* Impatto Prestazioni */}
                <div className="mt-4 p-3 bg-gray-800/40 rounded">
                  <div className="text-sm text-gray-300 space-y-1">
                    <div className="flex justify-between">
                      <span>🏎️ Velocità Massima:</span>
                      <span className={setupImpact.topSpeed >= 0 ? 'text-green-400' : 'text-red-400'}>
                        {setupImpact.topSpeed >= 0 ? '+' : ''}{setupImpact.topSpeed.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>🌪️ Curve:</span>
                      <span className={setupImpact.cornering >= 0 ? 'text-green-400' : 'text-red-400'}>
                        {setupImpact.cornering >= 0 ? '+' : ''}{setupImpact.cornering.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>⚡ Accelerazione:</span>
                      <span className={setupImpact.acceleration >= 0 ? 'text-green-400' : 'text-red-400'}>
                        {setupImpact.acceleration >= 0 ? '+' : ''}{setupImpact.acceleration.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>🛞 Usura Gomme:</span>
                      <span className={setupImpact.tyreWear <= 0 ? 'text-green-400' : 'text-red-400'}>
                        {setupImpact.tyreWear >= 0 ? '+' : ''}{setupImpact.tyreWear.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;