import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { F1_DRIVERS_2024 } from '../data/mock';

const DriverManagement = ({ gameState, onDriverChange }) => {
  const [showContract, setShowContract] = useState(null);
  const [selectedNewDriver, setSelectedNewDriver] = useState(null);

  const formatCurrency = (amount) => {
    return `€${(amount / 1000000).toFixed(1)}M`;
  };

  const getContractStatus = (driver) => {
    // Simula stato contratto - in un'app reale questo verrebbe dal backend
    const contractLength = Math.floor(Math.random() * 3) + 1; // 1-3 anni
    const isExpiring = Math.random() > 0.7; // 30% probabilità di scadenza
    
    return {
      yearsRemaining: contractLength,
      isExpiring,
      renewalCost: driver.salary * (isExpiring ? 1.2 : 1.5), // Costo rinnovo
      releaseCost: driver.salary * 0.5 // Costo per licenziare
    };
  };

  const availableDrivers = F1_DRIVERS_2024.filter(driver => 
    driver.id !== gameState.playerTeam?.driver1?.id && 
    driver.id !== gameState.playerTeam?.driver2?.id
  );

  const handleDriverAction = (driverPosition, action, newDriver = null) => {
    const currentDriver = gameState.playerTeam[driverPosition];
    const contract = getContractStatus(currentDriver);
    
    if (action === 'release') {
      // Licenzia pilota
      onDriverChange({
        action: 'release',
        position: driverPosition,
        cost: contract.releaseCost,
        driver: currentDriver
      });
    } else if (action === 'renew') {
      // Rinnova contratto
      onDriverChange({
        action: 'renew',
        position: driverPosition,
        cost: contract.renewalCost,
        driver: currentDriver
      });
    } else if (action === 'replace' && newDriver) {
      // Sostituisci pilota
      onDriverChange({
        action: 'replace',
        position: driverPosition,
        cost: contract.releaseCost + newDriver.salary,
        oldDriver: currentDriver,
        newDriver: newDriver
      });
    }
    
    setShowContract(null);
    setSelectedNewDriver(null);
  };

  const ContractDialog = ({ driver, position }) => {
    const contract = getContractStatus(driver);
    
    return (
      <DialogContent className="bg-black/90 border-gray-600 text-white max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">Gestione Contratto - {driver.name}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Driver Info */}
          <div className="flex items-center gap-4 p-4 bg-gray-800/50 rounded">
            <div className="flex-1">
              <h3 className="text-lg font-bold">{driver.name}</h3>
              <p className="text-gray-400">{driver.nationality} • Rating: {driver.rating}</p>
              <p className="text-sm text-gray-500">Stipendio attuale: {formatCurrency(driver.salary)}</p>
            </div>
            <Badge variant={contract.isExpiring ? "destructive" : "outline"}>
              {contract.yearsRemaining} {contract.yearsRemaining === 1 ? 'anno' : 'anni'} rimanenti
            </Badge>
          </div>

          {/* Contract Options */}
          <div className="space-y-3">
            <h4 className="font-bold text-gray-300">Opzioni disponibili:</h4>
            
            {/* Renew Contract */}
            <div className="flex justify-between items-center p-3 border border-green-500/30 rounded">
              <div>
                <div className="font-medium text-green-400">🔄 Rinnova Contratto</div>
                <div className="text-sm text-gray-400">Estendi per 2 anni</div>
              </div>
              <div className="text-right">
                <div className="text-green-400 font-bold">{formatCurrency(contract.renewalCost)}</div>
                <Button 
                  size="sm" 
                  className="mt-1 bg-green-600 hover:bg-green-700"
                  onClick={() => handleDriverAction(position, 'renew')}
                >
                  Rinnova
                </Button>
              </div>
            </div>

            {/* Release Driver */}
            <div className="flex justify-between items-center p-3 border border-red-500/30 rounded">
              <div>
                <div className="font-medium text-red-400">❌ Licenzia Pilota</div>
                <div className="text-sm text-gray-400">Rescindi contratto</div>
              </div>
              <div className="text-right">
                <div className="text-red-400 font-bold">{formatCurrency(contract.releaseCost)}</div>
                <Button 
                  size="sm" 
                  variant="destructive"
                  onClick={() => handleDriverAction(position, 'release')}
                >
                  Licenzia
                </Button>
              </div>
            </div>

            {/* Replace Driver */}
            <div className="p-3 border border-blue-500/30 rounded space-y-3">
              <div className="font-medium text-blue-400">🔄 Sostituisci Pilota</div>
              
              <Select onValueChange={(value) => {
                const newDriver = availableDrivers.find(d => d.id === value);
                setSelectedNewDriver(newDriver);
              }}>
                <SelectTrigger className="bg-black/30 border-gray-600 text-white">
                  <SelectValue placeholder="Seleziona nuovo pilota..." />
                </SelectTrigger>
                <SelectContent className="bg-black border-gray-600">
                  {availableDrivers.slice(0, 10).map(availableDriver => (
                    <SelectItem key={availableDriver.id} value={availableDriver.id} className="text-white hover:bg-gray-800">
                      <div className="flex justify-between items-center w-full">
                        <div>
                          <div>{availableDriver.name}</div>
                          <div className="text-xs text-gray-400">Rating: {availableDriver.rating}</div>
                        </div>
                        <span className="text-blue-400 ml-2">{formatCurrency(availableDriver.salary)}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedNewDriver && (
                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-400">
                    Costo totale: {formatCurrency(contract.releaseCost + selectedNewDriver.salary)}
                  </div>
                  <Button 
                    size="sm" 
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() => handleDriverAction(position, 'replace', selectedNewDriver)}
                  >
                    Sostituisci
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    );
  };

  return (
    <Card className="bg-black/60 backdrop-blur-lg border-purple-500/40">
      <CardHeader>
        <CardTitle className="text-white text-xl">👥 Gestione Piloti</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Driver 1 */}
        <div className="flex items-center justify-between p-4 bg-blue-900/20 rounded border border-blue-500/30">
          <div>
            <h3 className="text-white font-bold text-lg">{gameState.playerTeam?.driver1?.name}</h3>
            <p className="text-gray-300">Rating: {gameState.playerTeam?.driver1?.rating} • {formatCurrency(gameState.playerTeam?.driver1?.salary)}</p>
            <Badge variant="outline" className="mt-1">Primo Pilota</Badge>
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                📋 Gestisci Contratto
              </Button>
            </DialogTrigger>
            <ContractDialog driver={gameState.playerTeam?.driver1} position="driver1" />
          </Dialog>
        </div>

        {/* Driver 2 */}
        <div className="flex items-center justify-between p-4 bg-green-900/20 rounded border border-green-500/30">
          <div>
            <h3 className="text-white font-bold text-lg">{gameState.playerTeam?.driver2?.name}</h3>
            <p className="text-gray-300">Rating: {gameState.playerTeam?.driver2?.rating} • {formatCurrency(gameState.playerTeam?.driver2?.salary)}</p>
            <Badge variant="outline" className="mt-1">Secondo Pilota</Badge>
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                📋 Gestisci Contratto
              </Button>
            </DialogTrigger>
            <ContractDialog driver={gameState.playerTeam?.driver2} position="driver2" />
          </Dialog>
        </div>

        {/* Team Info */}
        <div className="mt-6 p-3 bg-gray-800/40 rounded">
          <div className="text-sm text-gray-400 space-y-1">
            <div>💡 <strong>Suggerimento:</strong> I contratti in scadenza costano meno da rinnovare</div>
            <div>⚠️ Licenziare un pilota costa il 50% del suo stipendio annuale</div>
            <div>🔄 Sostituire un pilota include sia il costo di licenziamento che il nuovo stipendio</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DriverManagement;