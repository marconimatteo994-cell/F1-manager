import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { SPONSORS_AVAILABLE, TEAM_PRINCIPALS_AVAILABLE, F1_DRIVERS_2024, INITIAL_BUDGET } from '../data/mock';

const TeamCreation = ({ onTeamCreated, initialBudget }) => {
  const [teamData, setTeamData] = useState({
    name: '',
    sponsor: null,
    academy: '',
    teamPrincipal: null,
    driver1: null,
    driver2: null
  });

  const calculateSpentBudget = () => {
    let spent = 0;
    if (teamData.sponsor) spent += teamData.sponsor.budget;
    if (teamData.teamPrincipal) spent += teamData.teamPrincipal.salary;
    if (teamData.driver1) spent += teamData.driver1.salary;
    if (teamData.driver2) spent += teamData.driver2.salary;
    return spent;
  };

  const remainingBudget = initialBudget - calculateSpentBudget();

  const handleSponsorSelect = (sponsorName) => {
    const sponsor = SPONSORS_AVAILABLE.find(s => s.name === sponsorName);
    setTeamData(prev => ({ ...prev, sponsor }));
  };

  const handleTeamPrincipalSelect = (tpName) => {
    const tp = TEAM_PRINCIPALS_AVAILABLE.find(t => t.name === tpName);
    if (tp.salary <= remainingBudget) {
      setTeamData(prev => ({ ...prev, teamPrincipal: tp }));
    }
  };

  const handleDriverSelect = (driverName, position) => {
    const driver = F1_DRIVERS_2024.find(d => d.name === driverName);
    if (driver.salary <= remainingBudget) {
      setTeamData(prev => ({ ...prev, [position]: driver }));
    }
  };

  const canCreateTeam = () => {
    return teamData.name && 
           teamData.sponsor && 
           teamData.academy && 
           teamData.teamPrincipal && 
           teamData.driver1 && 
           teamData.driver2 &&
           remainingBudget >= 0;
  };

  const formatCurrency = (amount) => {
    return `€${(amount / 1000000).toFixed(1)}M`;
  };

  const availableDrivers = F1_DRIVERS_2024.filter(driver => 
    driver.salary <= remainingBudget && 
    driver.id !== teamData.driver1?.id && 
    driver.id !== teamData.driver2?.id
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Crea il Tuo Team</h1>
          <p className="text-gray-300">Costruisci la tua scuderia da zero con un budget limitato</p>
        </div>

        {/* Budget Display */}
        <Card className="bg-black/60 backdrop-blur-lg border-red-500/40">
          <CardContent className="p-6">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <Label className="text-gray-300 text-sm">Budget Iniziale</Label>
                <div className="text-xl font-bold text-green-400">{formatCurrency(initialBudget)}</div>
              </div>
              <div>
                <Label className="text-gray-300 text-sm">Speso</Label>
                <div className="text-xl font-bold text-red-400">{formatCurrency(calculateSpentBudget())}</div>
              </div>
              <div>
                <Label className="text-gray-300 text-sm">Rimanente</Label>
                <div className={`text-xl font-bold ${remainingBudget >= 0 ? 'text-green-400' : 'text-red-500'}`}>
                  {formatCurrency(remainingBudget)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista verticale configurazione team */}
        <div className="space-y-4">
          {/* 1. Nome Team */}
          <Card className="bg-black/60 backdrop-blur-lg border-blue-500/40">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">1</div>
                <div className="flex-1">
                  <Label className="text-white font-medium">Nome Team</Label>
                  <Input
                    value={teamData.name}
                    onChange={(e) => setTeamData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Inserisci nome team..."
                    className="mt-1 bg-black/30 border-gray-600 text-white placeholder:text-gray-400"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 2. Academy */}
          <Card className="bg-black/60 backdrop-blur-lg border-green-500/40">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">2</div>
                <div className="flex-1">
                  <Label className="text-white font-medium">Academy</Label>
                  <Input
                    value={teamData.academy}
                    onChange={(e) => setTeamData(prev => ({ ...prev, academy: e.target.value }))}
                    placeholder="Nome dell'academy..."
                    className="mt-1 bg-black/30 border-gray-600 text-white placeholder:text-gray-400"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 3. Sponsor */}
          <Card className="bg-black/60 backdrop-blur-lg border-yellow-500/40">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold">3</div>
                <div className="flex-1">
                  <Label className="text-white font-medium">Sponsor Principale</Label>
                  <Select onValueChange={handleSponsorSelect}>
                    <SelectTrigger className="mt-1 bg-black/30 border-gray-600 text-white">
                      <SelectValue placeholder="Seleziona sponsor..." />
                    </SelectTrigger>
                    <SelectContent className="bg-black border-gray-600">
                      {SPONSORS_AVAILABLE.map(sponsor => (
                        <SelectItem key={sponsor.name} value={sponsor.name} className="text-white hover:bg-gray-800">
                          <div className="flex justify-between items-center w-full">
                            <span>{sponsor.name}</span>
                            <Badge variant="outline" className="ml-2 text-green-400 border-green-400">
                              +{formatCurrency(sponsor.budget)}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 4. Team Principal */}
          <Card className="bg-black/60 backdrop-blur-lg border-purple-500/40">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold">4</div>
                <div className="flex-1">
                  <Label className="text-white font-medium">Team Principal</Label>
                  <Select onValueChange={handleTeamPrincipalSelect}>
                    <SelectTrigger className="mt-1 bg-black/30 border-gray-600 text-white">
                      <SelectValue placeholder="Seleziona team principal..." />
                    </SelectTrigger>
                    <SelectContent className="bg-black border-gray-600">
                      {TEAM_PRINCIPALS_AVAILABLE
                        .filter(tp => tp.salary <= remainingBudget)
                        .map(tp => (
                        <SelectItem key={tp.name} value={tp.name} className="text-white hover:bg-gray-800">
                          <div className="flex justify-between items-center w-full">
                            <div>
                              <div>{tp.name}</div>
                              <div className="text-xs text-gray-400">{tp.specialty}</div>
                            </div>
                            <Badge variant="destructive" className="ml-2">
                              -{formatCurrency(tp.salary)}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 5. Primo Pilota */}
          <Card className="bg-black/60 backdrop-blur-lg border-red-500/40">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-bold">5</div>
                <div className="flex-1">
                  <Label className="text-white font-medium">Primo Pilota</Label>
                  <Select onValueChange={(value) => handleDriverSelect(value, 'driver1')}>
                    <SelectTrigger className="mt-1 bg-black/30 border-gray-600 text-white">
                      <SelectValue placeholder="Seleziona primo pilota..." />
                    </SelectTrigger>
                    <SelectContent className="bg-black border-gray-600">
                      {availableDrivers.map(driver => (
                        <SelectItem key={driver.id} value={driver.name} className="text-white hover:bg-gray-800">
                          <div className="flex justify-between items-center w-full">
                            <div>
                              <div>{driver.name}</div>
                              <div className="text-xs text-gray-400">Rating: {driver.rating} • {driver.nationality}</div>
                            </div>
                            <Badge variant="destructive" className="ml-2">
                              -{formatCurrency(driver.salary)}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 6. Secondo Pilota */}
          <Card className="bg-black/60 backdrop-blur-lg border-orange-500/40">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold">6</div>
                <div className="flex-1">
                  <Label className="text-white font-medium">Secondo Pilota</Label>
                  <Select onValueChange={(value) => handleDriverSelect(value, 'driver2')}>
                    <SelectTrigger className="mt-1 bg-black/30 border-gray-600 text-white">
                      <SelectValue placeholder="Seleziona secondo pilota..." />
                    </SelectTrigger>
                    <SelectContent className="bg-black border-gray-600">
                      {availableDrivers.map(driver => (
                        <SelectItem key={driver.id} value={driver.name} className="text-white hover:bg-gray-800">
                          <div className="flex justify-between items-center w-full">
                            <div>
                              <div>{driver.name}</div>
                              <div className="text-xs text-gray-400">Rating: {driver.rating} • {driver.nationality}</div>
                            </div>
                            <Badge variant="destructive" className="ml-2">
                              -{formatCurrency(driver.salary)}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Create Team Button */}
        <div className="text-center pt-6">
          <Button
            onClick={() => onTeamCreated({ ...teamData, remainingBudget })}
            disabled={!canCreateTeam()}
            size="lg"
            className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-4 px-12 text-xl disabled:opacity-50 disabled:cursor-not-allowed shadow-xl"
          >
            🏁 Inizia Carriera
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TeamCreation;