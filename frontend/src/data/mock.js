// Mock data per F1 Manager 2025 - Dati realistici F1 2024/2025

export const F1_TEAMS_2024 = [
  { id: 'red-bull', name: 'Red Bull Racing', budget: 145000000, performance: 95 },
  { id: 'ferrari', name: 'Scuderia Ferrari', budget: 135000000, performance: 88 },
  { id: 'mclaren', name: 'McLaren F1 Team', budget: 120000000, performance: 85 },
  { id: 'mercedes', name: 'Mercedes-AMG F1', budget: 140000000, performance: 82 },
  { id: 'aston-martin', name: 'Aston Martin F1', budget: 110000000, performance: 78 },
  { id: 'alpine', name: 'BWT Alpine F1', budget: 100000000, performance: 72 },
  { id: 'williams', name: 'Williams Racing', budget: 95000000, performance: 68 },
  { id: 'rb', name: 'RB F1 Team', budget: 90000000, performance: 70 },
  { id: 'kick-sauber', name: 'Kick Sauber', budget: 85000000, performance: 65 },
  { id: 'haas', name: 'MoneyGram Haas F1', budget: 80000000, performance: 62 }
];

export const F1_DRIVERS_2024 = [
  // Red Bull Racing
  { id: 'verstappen', name: 'Max Verstappen', team: 'red-bull', salary: 55000000, rating: 98, age: 27, nationality: 'NED' },
  { id: 'perez', name: 'Sergio Pérez', team: 'red-bull', salary: 12000000, rating: 84, age: 34, nationality: 'MEX' },
  
  // Ferrari
  { id: 'leclerc', name: 'Charles Leclerc', team: 'ferrari', salary: 25000000, rating: 92, age: 27, nationality: 'MON' },
  { id: 'sainz', name: 'Carlos Sainz Jr.', team: 'ferrari', salary: 10000000, rating: 87, age: 30, nationality: 'ESP' },
  
  // McLaren
  { id: 'norris', name: 'Lando Norris', team: 'mclaren', salary: 15000000, rating: 89, age: 25, nationality: 'GBR' },
  { id: 'piastri', name: 'Oscar Piastri', team: 'mclaren', salary: 3000000, rating: 82, age: 23, nationality: 'AUS' },
  
  // Mercedes
  { id: 'hamilton', name: 'Lewis Hamilton', team: 'mercedes', salary: 45000000, rating: 93, age: 40, nationality: 'GBR' },
  { id: 'russell', name: 'George Russell', team: 'mercedes', salary: 8000000, rating: 85, age: 27, nationality: 'GBR' },
  
  // Aston Martin
  { id: 'alonso', name: 'Fernando Alonso', team: 'aston-martin', salary: 20000000, rating: 91, age: 43, nationality: 'ESP' },
  { id: 'stroll', name: 'Lance Stroll', team: 'aston-martin', salary: 5000000, rating: 72, age: 26, nationality: 'CAN' },
  
  // Alpine
  { id: 'gasly', name: 'Pierre Gasly', team: 'alpine', salary: 6000000, rating: 79, age: 28, nationality: 'FRA' },
  { id: 'ocon', name: 'Esteban Ocon', team: 'alpine', salary: 4000000, rating: 77, age: 28, nationality: 'FRA' },
  
  // Williams
  { id: 'albon', name: 'Alexander Albon', team: 'williams', salary: 3500000, rating: 80, age: 28, nationality: 'THA' },
  { id: 'colapinto', name: 'Franco Colapinto', team: 'williams', salary: 1000000, rating: 74, age: 21, nationality: 'ARG' },
  
  // RB
  { id: 'tsunoda', name: 'Yuki Tsunoda', team: 'rb', salary: 2500000, rating: 76, age: 24, nationality: 'JPN' },
  { id: 'lawson', name: 'Liam Lawson', team: 'rb', salary: 1200000, rating: 73, age: 22, nationality: 'NZL' },
  
  // Kick Sauber
  { id: 'bottas', name: 'Valtteri Bottas', team: 'kick-sauber', salary: 8000000, rating: 83, age: 35, nationality: 'FIN' },
  { id: 'zhou', name: 'Zhou Guanyu', team: 'kick-sauber', salary: 2000000, rating: 71, age: 25, nationality: 'CHN' },
  
  // Haas
  { id: 'hulkenberg', name: 'Nico Hülkenberg', team: 'haas', salary: 4000000, rating: 81, age: 37, nationality: 'GER' },
  { id: 'magnussen', name: 'Kevin Magnussen', team: 'haas', salary: 3000000, rating: 75, age: 32, nationality: 'DEN' }
];

export const F1_CIRCUITS_2025 = [
  { id: 'bahrain', name: 'Circuito Internazionale del Bahrain', country: 'Bahrain', laps: 57, length: 5.412, type: 'desertico' },
  { id: 'saudi-arabia', name: 'Circuito Cittadino di Jeddah', country: 'Arabia Saudita', laps: 50, length: 6.174, type: 'cittadino' },
  { id: 'australia', name: 'Circuito di Albert Park', country: 'Australia', laps: 58, length: 5.278, type: 'semi-cittadino' },
  { id: 'japan', name: 'Circuito di Suzuka', country: 'Giappone', laps: 53, length: 5.807, type: 'permanente' },
  { id: 'china', name: 'Circuito Internazionale di Shanghai', country: 'Cina', laps: 56, length: 5.451, type: 'permanente' },
  { id: 'miami', name: 'Circuito Internazionale di Miami', country: 'Stati Uniti', laps: 57, length: 5.41, type: 'cittadino' },
  { id: 'emilia-romagna', name: 'Autodromo Enzo e Dino Ferrari', country: 'Italia', laps: 63, length: 4.909, type: 'permanente' },
  { id: 'monaco', name: 'Circuito di Monte Carlo', country: 'Monaco', laps: 78, length: 3.337, type: 'cittadino' },
  { id: 'canada', name: 'Circuito Gilles Villeneuve', country: 'Canada', laps: 70, length: 4.361, type: 'semi-permanente' },
  { id: 'spain', name: 'Circuito di Catalogna', country: 'Spagna', laps: 66, length: 4.675, type: 'permanente' },
  { id: 'austria', name: 'Red Bull Ring', country: 'Austria', laps: 71, length: 4.318, type: 'permanente' },
  { id: 'great-britain', name: 'Circuito di Silverstone', country: 'Gran Bretagna', laps: 52, length: 5.891, type: 'permanente' },
  { id: 'hungary', name: 'Hungaroring', country: 'Ungheria', laps: 70, length: 4.381, type: 'permanente' },
  { id: 'belgium', name: 'Circuito di Spa-Francorchamps', country: 'Belgio', laps: 44, length: 7.004, type: 'permanente' },
  { id: 'netherlands', name: 'Circuito di Zandvoort', country: 'Paesi Bassi', laps: 72, length: 4.252, type: 'permanente' },
  { id: 'italy', name: 'Autodromo Nazionale di Monza', country: 'Italia', laps: 53, length: 5.793, type: 'permanente' },
  { id: 'azerbaijan', name: 'Circuito Cittadino di Baku', country: 'Azerbaigian', laps: 51, length: 6.003, type: 'cittadino' },
  { id: 'singapore', name: 'Circuito Cittadino di Marina Bay', country: 'Singapore', laps: 62, length: 5.063, type: 'cittadino' },
  { id: 'usa', name: 'Circuito delle Americhe', country: 'Stati Uniti', laps: 56, length: 5.513, type: 'permanente' },
  { id: 'mexico', name: 'Autodromo Hermanos Rodriguez', country: 'Messico', laps: 71, length: 4.304, type: 'permanente' },
  { id: 'brazil', name: 'Autodromo José Carlos Pace', country: 'Brasile', laps: 71, length: 4.309, type: 'permanente' },
  { id: 'las-vegas', name: 'Circuito Cittadino di Las Vegas', country: 'Stati Uniti', laps: 50, length: 6.201, type: 'cittadino' },
  { id: 'qatar', name: 'Circuito Internazionale di Lusail', country: 'Qatar', laps: 57, length: 5.419, type: 'permanente' },
  { id: 'abu-dhabi', name: 'Circuito di Yas Marina', country: 'Emirati Arabi Uniti', laps: 58, length: 5.281, type: 'permanente' }
];

export const SPONSORS_AVAILABLE = [
  { name: 'Vodafone', budget: 25000000, requirements: { performance: 75 } },
  { name: 'Shell', budget: 30000000, requirements: { performance: 80 } },
  { name: 'Microsoft', budget: 35000000, requirements: { performance: 85 } },
  { name: 'Oracle', budget: 40000000, requirements: { performance: 90 } },
  { name: 'Petronas', budget: 45000000, requirements: { performance: 85 } },
  { name: 'Ferrari', budget: 20000000, requirements: { performance: 70 } },
  { name: 'Mercedes-Benz', budget: 38000000, requirements: { performance: 88 } },
  { name: 'Red Bull', budget: 50000000, requirements: { performance: 95 } },
  { name: 'McLaren', budget: 28000000, requirements: { performance: 82 } },
  { name: 'Aston Martin', budget: 32000000, requirements: { performance: 78 } }
];

export const TEAM_PRINCIPALS_AVAILABLE = [
  { name: 'Christian Horner', salary: 8000000, experience: 95, specialty: 'strategia' },
  { name: 'Toto Wolff', salary: 10000000, experience: 92, specialty: 'management' },
  { name: 'Fred Vasseur', salary: 6000000, experience: 88, specialty: 'sviluppo' },
  { name: 'Andrea Stella', salary: 5500000, experience: 85, specialty: 'tecnica' },
  { name: 'Mike Krack', salary: 4000000, experience: 78, specialty: 'organizzazione' },
  { name: 'James Vowles', salary: 4500000, experience: 82, specialty: 'strategia' },
  { name: 'Ayao Komatsu', salary: 3000000, experience: 75, specialty: 'sviluppo' },
  { name: 'Laurent Mekies', salary: 3500000, experience: 80, specialty: 'tecnica' }
];

export const INITIAL_BUDGET = 120000000; // 120 milioni di euro

export const mockGameState = {
  currentSeason: 2025,
  currentRound: 1,
  playerTeam: null,
  championship: {
    drivers: F1_DRIVERS_2024.map(driver => ({
      ...driver,
      points: 0,
      position: 0
    })),
    constructors: F1_TEAMS_2024.map(team => ({
      ...team,
      points: 0,
      position: 0
    }))
  },
  calendar: F1_CIRCUITS_2025.map((circuit, index) => ({
    ...circuit,
    round: index + 1,
    date: new Date(2025, 2 + Math.floor(index * 0.75), 15 + (index * 14) % 28),
    completed: false,
    hasSprintWeekend: [2, 5, 8, 11, 14, 17, 20, 23].includes(index + 1) // Sprint ogni 3-4 weekend
  }))
};