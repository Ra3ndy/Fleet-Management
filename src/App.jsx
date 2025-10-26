import { useState, useEffect, useRef } from 'react';
import { 
  LogOut, AlertTriangle, FileText, Wrench, BookOpen, Plus, 
  Calendar, CheckSquare, FileCheck, Ship, Truck, Car, Menu, 
  Home, Anchor, Shield, Settings, ClipboardList, File, User, 
  ArrowLeft, Download, Filter, ChevronDown, ChevronRight, Printer 
} from 'lucide-react';

// Custom Loader Icon
const LoaderIcon = ({ className = "w-5 h-5" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 16L2 20H8L6 16Z" />
    <rect x="4" y="8" width="16" height="8" rx="2" />
    <circle cx="8" cy="16" r="2" />
    <circle cx="16" cy="16" r="2" />
    <path d="M12 8V4H4V8" />
    <path d="M16 8V4H20V8" />
    <path d="M20 12H22L20 16" />
    <path d="M20 16V20H16V16" />
  </svg>
);

// Mock data
const mockFleetData = {
  barges: [
    {
      id: '1',
      name: 'Romano P',
      type: 'Barge',
      registration: 'BRG-001',
      status: 'Active',
      certificates: 8,
      expiringSoon: 2,
      reports: 12,
      maintenancePending: 3,
      logBooks: 6,
      particulars: {
        length: '120m',
        width: '25m',
        capacity: '5000 tons',
        yearBuilt: '2018',
        location: 'Port of Rotterdam'
      },
      logBooksList: [
        'Romano P Deck Log Book',
        'Romano P Engine Log Book', 
        'Romano P Ballast Water Record Book',
        'Romano P Sewage Record Book',
        'Romano P Garbage Record Book',
        'Romano P Bunker Record Book'
      ]
    }
  ],
  loaders: [
    {
      id: '3',
      name: 'Bobcat S590',
      type: 'Loader',
      registration: 'LDR-001',
      status: 'Active',
      certificates: 4,
      expiringSoon: 0,
      reports: 6,
      maintenancePending: 2,
      logBooks: 2,
      particulars: {
        capacity: '50 tons/hour',
        model: 'Heavy Duty 5000',
        yearBuilt: '2019',
        location: 'Port of Antwerp'
      },
      logBooksList: [
        'Bobcat S590 Maintenance Log Book',
        'Bobcat S590 Operation Log Book'
      ]
    }
  ],
  cars: [
    {
      id: '4',
      name: 'Dacia Jogger',
      type: 'Car',
      registration: 'CAR-001',
      status: 'Active',
      certificates: 2,
      expiringSoon: 1,
      reports: 3,
      maintenancePending: 0,
      logBooks: 1,
      particulars: {
        make: 'Dacia',
        model: 'Jogger',
        year: '2022',
        mileage: '15,000 km',
        location: 'Headquarters'
      },
      logBooksList: [
        'Dacia Jogger Vehicle Log Book'
      ]
    }
  ]
};

const initialLogEntries = {
  'Romano P Deck Log Book': [
    { id: 1, date: '2024-01-15', content: 'Daily deck inspection completed. All safety equipment in good condition.', author: 'John Smith', location: 'Port', at: 'Rotterdam' },
    { id: 2, date: '2024-01-16', content: 'Cargo loading operations. Weather conditions favorable.', author: 'Maria Rodriguez', location: 'Port', at: 'Antwerp' },
    { id: 3, date: '2024-01-17', content: 'Emergency drill conducted. All crew participated successfully.', author: 'John Smith', location: 'Anchor', at: 'Position A' }
  ],
  'Romano P Engine Log Book': [
    { id: 1, date: '2024-01-15', content: JSON.stringify({
      date: '2024-01-15',
      fromHour: '08:00',
      toHour: '16:00',
      categories: ['Bunker', 'Oil'],
      tankLevels: [
        { tank: 'DO Storage Tk. 10C', readingTime: '08:00', sounding: '150', volume: '500', unit: 'MT' }
      ],
      notes: 'Routine engine check completed'
    }), author: 'Mike Johnson', location: 'Port', at: 'Rotterdam' },
    { id: 2, date: '2024-01-16', content: JSON.stringify({
      date: '2024-01-16',
      fromHour: '06:00',
      toHour: '18:00',
      categories: ['Shifting'],
      fluidTransfers: [
        { fluidType: 'Diesel', fromLocation: 'Tank A', toLocation: 'Tank B', startHour: '09:00', stopHour: '11:00', quantity: '200', unit: 'MT' }
      ],
      notes: 'Fuel transfer operation'
    }), author: 'Mike Johnson', location: 'Anchor', at: 'Position B' }
  ],
  'Bobcat S590 Maintenance Log Book': [
    { id: 1, date: '2024-01-14', content: 'Hydraulic system checked. No leaks detected.', author: 'Tom Brown', location: 'Port', at: 'Antwerp' },
    { id: 2, date: '2024-01-16', content: 'Tire pressure adjusted. All systems operational.', author: 'Tom Brown', location: 'Port', at: 'Antwerp' }
  ],
  'Dacia Jogger Vehicle Log Book': [
    { id: 1, date: '2024-01-13', content: 'Oil change and routine maintenance performed.', author: 'Alex Davis', location: 'Port', at: 'Headquarters' },
    { id: 2, date: '2024-01-17', content: 'Fuel refill: 45 liters. Mileage: 15,200 km.', author: 'Alex Davis', location: 'Port', at: 'Headquarters' }
  ]
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [logBooksView, setLogBooksView] = useState('equipment');
  const [selectedLogBook, setSelectedLogBook] = useState(null);
  const [logEntries, setLogEntries] = useState(initialLogEntries);
  const [filterDate, setFilterDate] = useState('');
  const [selectedLogEntry, setSelectedLogEntry] = useState(null);
  
  // Engine Log Book specific state
  const [engineLogData, setEngineLogData] = useState({
    date: new Date().toISOString().split('T')[0],
    fromHour: '',
    toHour: '',
    location: '',
    at: '',
    categories: [],
    tankLevels: [],
    fluidTransfers: [],
    operationLogs: [],
    maintenanceLogs: [],
    dailyConsumptions: [],
    notes: ''
  });

  // Author state
  const [useLoggedInUser, setUseLoggedInUser] = useState(true);
  const [manualAuthor, setManualAuthor] = useState('');

  // Mock admin users
  const adminUsers = [
    { username: 'admin', password: 'admin123', role: 'admin', name: 'Admin User' },
    { username: 'manager', password: 'manager123', role: 'manager', name: 'Fleet Manager' },
    { username: 'operator', password: 'operator123', role: 'operator', name: 'Equipment Operator' }
  ];

  // Update clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    const user = adminUsers.find(u => u.username === loginForm.username && u.password === loginForm.password);
    if (user) {
      setCurrentUser(user);
    } else {
      alert('Invalid credentials');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('dashboard');
    setSelectedCategory(null);
    setSelectedEquipment(null);
    setLogBooksView('equipment');
    setSelectedLogBook(null);
    setFilterDate('');
    setSelectedLogEntry(null);
    setEngineLogData({
      date: new Date().toISOString().split('T')[0],
      fromHour: '',
      toHour: '',
      location: '',
      at: '',
      categories: [],
      tankLevels: [],
      fluidTransfers: [],
      operationLogs: [],
      maintenanceLogs: [],
      dailyConsumptions: [],
      notes: ''
    });
    setUseLoggedInUser(true);
    setManualAuthor('');
  };

  const getTotalFleetCount = () => {
    return Object.values(mockFleetData).reduce((total, category) => total + category.length, 0);
  };

  const getTotalCertificates = () => {
    return Object.values(mockFleetData).flat().reduce((total, equipment) => total + equipment.certificates, 0);
  };

  const getTotalExpiringSoon = () => {
    return Object.values(mockFleetData).flat().reduce((total, equipment) => total + equipment.expiringSoon, 0);
  };

  const getTotalReports = () => {
    return Object.values(mockFleetData).flat().reduce((total, equipment) => total + equipment.reports, 0);
  };

  const getTotalMaintenancePending = () => {
    return Object.values(mockFleetData).flat().reduce((total, equipment) => total + equipment.maintenancePending, 0);
  };

  const getTotalLogBooks = () => {
    return Object.values(mockFleetData).flat().reduce((total, equipment) => total + equipment.logBooks, 0);
  };

  const getCategoryData = (category) => {
    switch (category) {
      case 'Barge': return mockFleetData.barges;
      case 'Loader': return mockFleetData.loaders;
      case 'Car': return mockFleetData.cars;
      default: return [];
    }
  };

  const getCategoryTotals = (category) => {
    const data = getCategoryData(category);
    return {
      fleet: data.length,
      certificates: data.reduce((total, equipment) => total + equipment.certificates, 0),
      expiringSoon: data.reduce((total, equipment) => total + equipment.expiringSoon, 0),
      reports: data.reduce((total, equipment) => total + equipment.reports, 0),
      maintenancePending: data.reduce((total, equipment) => total + equipment.maintenancePending, 0),
      logBooks: data.reduce((total, equipment) => total + equipment.logBooks, 0)
    };
  };

  const getAllLogBooks = () => {
    const allLogBooks = [];
    Object.values(mockFleetData).flat().forEach(equipment => {
      equipment.logBooksList.forEach(logBook => {
        allLogBooks.push({
          name: logBook,
          equipment: equipment.name,
          type: equipment.type
        });
      });
    });
    return allLogBooks;
  };

  // === Helper: Păstrează doar cifrele (pentru onChange) ===
  const keepOnlyDigits = (value) => {
    return value.replace(/[^0-9]/g, '');
  };

  // === Helper: Formatează în HH:MM (pentru onBlur) ===
  const formatToHHMM = (input) => {
    if (!input) return '';
    let clean = input.replace(/[^0-9]/g, '');
    if (clean.length === 0) return '';
    
    // Completează cu zerouri la stânga până la 4 cifre
    while (clean.length < 4) clean = '0' + clean;
    if (clean.length > 4) clean = clean.slice(0, 4);
    
    const hh = clean.slice(0, 2);
    const mm = clean.slice(2, 4);
    const h = Math.min(23, parseInt(hh, 10)).toString().padStart(2, '0');
    const m = Math.min(59, parseInt(mm, 10)).toString().padStart(2, '0');
    
    return `${h}:${m}`;
  };

  const handleAddLogEntry = (e) => {
    e.preventDefault();
    if (!engineLogData.date || !engineLogData.fromHour || !engineLogData.toHour || !engineLogData.location || !engineLogData.at) {
      alert('Please fill in all required header fields');
      return;
    }

    // Formatează orele înainte de salvare (pentru siguranță)
    const formattedFrom = formatToHHMM(engineLogData.fromHour);
    const formattedTo = formatToHHMM(engineLogData.toHour);
    
    if (formattedFrom === '00:00' || formattedTo === '00:00') {
      alert('Please enter valid time values (HHMM format)');
      return;
    }

    const logContent = JSON.stringify({
      ...engineLogData,
      fromHour: formattedFrom,
      toHour: formattedTo
    }, null, 2);
    
    const currentEntries = logEntries[selectedLogBook] || [];
    const authorName = useLoggedInUser ? currentUser?.name : manualAuthor;

    if (!useLoggedInUser && !manualAuthor.trim()) {
      alert('Please enter an author name');
      return;
    }

    const newEntry = {
      id: currentEntries.length + 1,
      date: engineLogData.date,
      content: logContent,
      author: authorName || 'Unknown',
      role: useLoggedInUser ? currentUser?.role : 'Manual Entry',
      categories: engineLogData.categories,
      location: engineLogData.location,
      at: engineLogData.at
    };

    setLogEntries(prev => ({
      ...prev,
      [selectedLogBook]: [...currentEntries, newEntry]
    }));

    // Reset
    setEngineLogData({
      date: new Date().toISOString().split('T')[0],
      fromHour: '',
      toHour: '',
      location: '',
      at: '',
      categories: [],
      tankLevels: [],
      fluidTransfers: [],
      operationLogs: [],
      maintenanceLogs: [],
      dailyConsumptions: [],
      notes: ''
    });
    setUseLoggedInUser(true);
    setManualAuthor('');
    setCurrentView('logbook-view');
  };

  // Category colors mapping
  const categoryColors = {
    'Bunker': 'bg-amber-800 text-white',
    'Sewage': 'bg-black text-white',
    'Garbage': 'bg-green-600 text-white', 
    'Shifting': 'bg-white text-gray-800 border border-gray-300',
    'Oil': 'bg-yellow-500 text-black',
    'Materials': 'bg-gray-600 text-white',
    'Ballast': 'bg-blue-600 text-white'
  };

  // Tank Level functions
  const addTankLevel = () => {
    setEngineLogData(prev => ({
      ...prev,
      tankLevels: [...prev.tankLevels, {
        tank: '',
        readingTime: '',
        sounding: '',
        volume: '',
        unit: 'MT'
      }]
    }));
  };

  const updateTankLevel = (index, field, value) => {
    setEngineLogData(prev => {
      const newTankLevels = [...prev.tankLevels];
      newTankLevels[index][field] = field === 'readingTime' ? keepOnlyDigits(value) : value;
      // Auto-set unit based on tank selection
      if (field === 'tank') {
        const serviceTanks = [
          'DO Service Tk. 8', 'DO Service Tk. 9', 'DO Service Cummins 1',
          'DO Service Perkins 2', 'DO Service Perkins 3'
        ];
        newTankLevels[index].unit = serviceTanks.includes(value) ? 'LTRS' : 'MT';
      }
      return { ...prev, tankLevels: newTankLevels };
    });
  };

  const updateTankLevelOnBlur = (index, field, value) => {
    if (field === 'readingTime') {
      setEngineLogData(prev => {
        const newTankLevels = [...prev.tankLevels];
        newTankLevels[index][field] = formatToHHMM(value);
        return { ...prev, tankLevels: newTankLevels };
      });
    }
  };

  const removeTankLevel = (index) => {
    setEngineLogData(prev => ({
      ...prev,
      tankLevels: prev.tankLevels.filter((_, i) => i !== index)
    }));
  };

  // Fluid Transfer functions
  const addFluidTransfer = () => {
    setEngineLogData(prev => ({
      ...prev,
      fluidTransfers: [...prev.fluidTransfers, {
        fluidType: '',
        fromLocation: '',
        toLocation: '',
        startHour: '',
        stopHour: '',
        quantity: '',
        unit: 'MT'
      }]
    }));
  };

  const updateFluidTransfer = (index, field, value) => {
    setEngineLogData(prev => {
      const newFluidTransfers = [...prev.fluidTransfers];
      newFluidTransfers[index][field] = 
        (field === 'startHour' || field === 'stopHour') 
          ? keepOnlyDigits(value) 
          : value;
      return { ...prev, fluidTransfers: newFluidTransfers };
    });
  };

  const updateFluidTransferOnBlur = (index, field, value) => {
    if (field === 'startHour' || field === 'stopHour') {
      setEngineLogData(prev => {
        const newTransfers = [...prev.fluidTransfers];
        newTransfers[index][field] = formatToHHMM(value);
        return { ...prev, fluidTransfers: newTransfers };
      });
    }
  };

  const updateFluidTransferUnit = (index, unit) => {
    setEngineLogData(prev => {
      const newTransfers = [...prev.fluidTransfers];
      newTransfers[index].unit = unit;
      return { ...prev, fluidTransfers: newTransfers };
    });
  };

  const removeFluidTransfer = (index) => {
    setEngineLogData(prev => ({
      ...prev,
      fluidTransfers: prev.fluidTransfers.filter((_, i) => i !== index)
    }));
  };

  // Operation Log functions
  const addOperationLog = () => {
    setEngineLogData(prev => ({
      ...prev,
      operationLogs: [...prev.operationLogs, {
        generator: '',
        periods: [{ runningHours: '', startTime: '', stopTime: '' }],
        temperature: { water: '', oil: '' },
        pressure: { water: '', oil: '', fuel: '' },
        generatorReadings: { amperes: '', kw: '', volts: '' }
      }]
    }));
  };

  const addOperationLogPeriod = (opLogIndex) => {
    setEngineLogData(prev => {
      const newOpLogs = [...prev.operationLogs];
      newOpLogs[opLogIndex].periods = [
        ...(newOpLogs[opLogIndex].periods || []),
        { runningHours: '', startTime: '', stopTime: '' }
      ];
      return { ...prev, operationLogs: newOpLogs };
    });
  };

  const updateOperationLog = (index, field, value) => {
    setEngineLogData(prev => {
      const newOperationLogs = [...prev.operationLogs];
      newOperationLogs[index][field] = value;
      return { ...prev, operationLogs: newOperationLogs };
    });
  };

  const updateOperationLogPeriod = (opLogIndex, periodIndex, field, value) => {
    setEngineLogData(prev => {
      const newOpLogs = [...prev.operationLogs];
      newOpLogs[opLogIndex].periods[periodIndex][field] = 
        field === 'startTime' || field === 'stopTime' 
          ? keepOnlyDigits(value) 
          : value;
      return { ...prev, operationLogs: newOpLogs };
    });
  };

  const updateOperationLogPeriodOnBlur = (opLogIndex, periodIndex, field, value) => {
    if (field === 'startTime' || field === 'stopTime') {
      setEngineLogData(prev => {
        const newOpLogs = [...prev.operationLogs];
        newOpLogs[opLogIndex].periods[periodIndex][field] = formatToHHMM(value);
        return { ...prev, operationLogs: newOpLogs };
      });
    }
  };

  const updateOperationLogTemperature = (index, tempType, value) => {
    setEngineLogData(prev => {
      const newOperationLogs = [...prev.operationLogs];
      newOperationLogs[index].temperature[tempType] = value;
      return { ...prev, operationLogs: newOperationLogs };
    });
  };

  const updateOperationLogPressure = (index, pressureType, value) => {
    setEngineLogData(prev => {
      const newOperationLogs = [...prev.operationLogs];
      newOperationLogs[index].pressure[pressureType] = value;
      return { ...prev, operationLogs: newOperationLogs };
    });
  };

  const updateOperationLogGeneratorReadings = (index, readingType, value) => {
    setEngineLogData(prev => {
      const newOperationLogs = [...prev.operationLogs];
      newOperationLogs[index].generatorReadings[readingType] = value;
      return { ...prev, operationLogs: newOperationLogs };
    });
  };

  const removeOperationLogPeriod = (opLogIndex, periodIndex) => {
    setEngineLogData(prev => {
      const newOpLogs = [...prev.operationLogs];
      newOpLogs[opLogIndex].periods.splice(periodIndex, 1);
      return { ...prev, operationLogs: newOpLogs };
    });
  };

  const removeOperationLog = (index) => {
    setEngineLogData(prev => ({
      ...prev,
      operationLogs: prev.operationLogs.filter((_, i) => i !== index)
    }));
  };

  // Maintenance Log functions
  const addMaintenanceLog = () => {
    setEngineLogData(prev => ({
      ...prev,
      maintenanceLogs: [...prev.maintenanceLogs, {
        generator: '',
        runningHours: '',
        replaced: [],
        cleaned: '',
        remarks: ''
      }]
    }));
  };

  const updateMaintenanceLog = (index, field, value) => {
    setEngineLogData(prev => {
      const newMaintenanceLogs = [...prev.maintenanceLogs];
      newMaintenanceLogs[index][field] = value;
      return { ...prev, maintenanceLogs: newMaintenanceLogs };
    });
  };

  const toggleMaintenanceReplaced = (index, item) => {
    setEngineLogData(prev => {
      const newMaintenanceLogs = [...prev.maintenanceLogs];
      const replaced = newMaintenanceLogs[index].replaced || [];
      if (replaced.includes(item)) {
        newMaintenanceLogs[index].replaced = replaced.filter(i => i !== item);
      } else {
        newMaintenanceLogs[index].replaced = [...replaced, item];
      }
      return { ...prev, maintenanceLogs: newMaintenanceLogs };
    });
  };

  const removeMaintenanceLog = (index) => {
    setEngineLogData(prev => ({
      ...prev,
      maintenanceLogs: prev.maintenanceLogs.filter((_, i) => i !== index)
    }));
  };

  // Daily Consumption functions
  const addDailyConsumption = () => {
    setEngineLogData(prev => ({
      ...prev,
      dailyConsumptions: [...prev.dailyConsumptions, {
        type: '',
        oilType: '',
        chemicalType: '',
        greaseType: '',
        quantity: '',
        unit: 'LTRS'
      }]
    }));
  };

  const updateDailyConsumption = (index, field, value) => {
    setEngineLogData(prev => {
      const newConsumptions = [...prev.dailyConsumptions];
      newConsumptions[index][field] = value;
      // Set unit based on type
      if (field === 'type') {
        if (value === 'Grease') {
          newConsumptions[index].unit = 'KGS';
        } else {
          newConsumptions[index].unit = 'LTRS';
        }
        // Reset specific fields when type changes
        newConsumptions[index].oilType = '';
        newConsumptions[index].chemicalType = '';
        newConsumptions[index].greaseType = '';
      }
      return { ...prev, dailyConsumptions: newConsumptions };
    });
  };

  const removeDailyConsumption = (index) => {
    setEngineLogData(prev => ({
      ...prev,
      dailyConsumptions: prev.dailyConsumptions.filter((_, i) => i !== index)
    }));
  };

  // Toggle category selection
  const toggleCategory = (category) => {
    setEngineLogData(prev => {
      const categories = prev.categories || [];
      if (categories.includes(category)) {
        return { ...prev, categories: categories.filter(c => c !== category) };
      } else {
        return { ...prev, categories: [...categories, category] };
      }
    });
  };

  // === Funcții REPARATE pentru Print, PDF și Edit ===
  const handlePrint = () => {
    if (!selectedLogEntry) return;
    
    try {
      const logData = typeof selectedLogEntry.content === 'string' 
        ? JSON.parse(selectedLogEntry.content)
        : selectedLogEntry.content;

      const printContent = `
        <div style="padding: 20px; font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
          <h1 style="text-align: center; color: #1f2937; margin-bottom: 20px;">${selectedLogBook}</h1>
          
          <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; font-size: 14px;">
              <div><strong>Date:</strong> ${logData.date || 'N/A'}</div>
              <div><strong>From:</strong> ${logData.fromHour || 'N/A'}</div>
              <div><strong>To:</strong> ${logData.toHour || 'N/A'}</div>
              <div><strong>Location:</strong> ${selectedLogEntry.location || 'N/A'}</div>
              <div><strong>AT:</strong> ${selectedLogEntry.at || 'N/A'}</div>
            </div>
          </div>

          ${logData.categories && logData.categories.length > 0 ? `
            <div style="margin-bottom: 20px;">
              <strong>Remarks:</strong> ${logData.categories.join(', ')}
            </div>
          ` : ''}

          ${logData.tankLevels && logData.tankLevels.length > 0 ? `
            <div style="margin-bottom: 20px;">
              <h3 style="border-bottom: 2px solid #e5e7eb; padding-bottom: 5px;">Tank Levels</h3>
              ${logData.tankLevels.map(tank => `
                <div style="margin: 10px 0; padding: 10px; background: #f3f4f6; border-radius: 5px;">
                  <strong>${tank.tank || 'N/A'}</strong><br/>
                  Reading Time: ${tank.readingTime || 'N/A'} | 
                  Sounding: ${tank.sounding || 'N/A'} cm | 
                  Volume: ${tank.volume || 'N/A'} ${tank.unit || 'MT'}
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${logData.fluidTransfers && logData.fluidTransfers.length > 0 ? `
            <div style="margin-bottom: 20px;">
              <h3 style="border-bottom: 2px solid #e5e7eb; padding-bottom: 5px;">Fluid Transfers</h3>
              ${logData.fluidTransfers.map(transfer => `
                <div style="margin: 10px 0; padding: 10px; background: #f3f4f6; border-radius: 5px;">
                  <strong>${transfer.fluidType || 'N/A'}</strong><br/>
                  From: ${transfer.fromLocation || 'N/A'} → To: ${transfer.toLocation || 'N/A'}<br/>
                  Time: ${transfer.startHour || 'N/A'} - ${transfer.stopHour || 'N/A'} | 
                  Quantity: ${transfer.quantity || 'N/A'} ${transfer.unit || 'MT'}
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${logData.notes ? `
            <div style="margin-bottom: 20px;">
              <h3 style="border-bottom: 2px solid #e5e7eb; padding-bottom: 5px;">Notes & Remarks</h3>
              <p style="white-space: pre-line;">${logData.notes}</p>
            </div>
          ` : ''}

          <div style="border-top: 1px solid #e5e7eb; padding-top: 15px; margin-top: 20px;">
            <p><strong>Author:</strong> ${selectedLogEntry.author || 'N/A'}</p>
            <p><strong>Role:</strong> ${selectedLogEntry.role || 'N/A'}</p>
            <p><strong>Generated on:</strong> ${new Date().toLocaleDateString()}</p>
          </div>
        </div>
      `;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>${selectedLogBook} - Print</title>
              <style>
                body { margin: 0; font-family: Arial, sans-serif; }
                @media print {
                  body { margin: 0.5in; }
                }
              </style>
            </head>
            <body>
              ${printContent}
              <script>
                window.onload = function() {
                  window.print();
                  setTimeout(() => window.close(), 500);
                }
              </script>
            </body>
          </html>
        `);
        printWindow.document.close();
      } else {
        alert('Please allow pop-ups for printing functionality');
      }
    } catch (error) {
      console.error('Error printing:', error);
      alert('Error generating print view. Please try again.');
    }
  };

  // === FUNCȚIA PDF IMBUNĂTĂȚITĂ ===
  const handleExportPDF = () => {
    if (!selectedLogEntry) return;
    
    try {
      const logData = typeof selectedLogEntry.content === 'string' 
        ? JSON.parse(selectedLogEntry.content)
        : selectedLogEntry.content;

      // Create PDF content with proper formatting
      let pdfContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>${selectedLogBook}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px;
              line-height: 1.4;
            }
            .header { 
              text-align: center; 
              margin-bottom: 30px;
              border-bottom: 2px solid #333;
              padding-bottom: 10px;
            }
            .section { 
              margin-bottom: 20px; 
            }
            .section-title {
              background: #f5f5f5;
              padding: 8px 12px;
              font-weight: bold;
              border-left: 4px solid #007acc;
              margin-bottom: 10px;
            }
            .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
            .grid-4 { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 10px; }
            .field { margin-bottom: 8px; }
            .field-label { font-weight: bold; color: #666; }
            .table { width: 100%; border-collapse: collapse; margin: 10px 0; }
            .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            .table th { background: #f8f9fa; font-weight: bold; }
            .notes { background: #f8f9fa; padding: 15px; border-radius: 5px; white-space: pre-line; }
            .footer { margin-top: 30px; padding-top: 15px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${selectedLogBook}</h1>
          </div>

          <div class="section">
            <div class="section-title">Basic Information</div>
            <div class="grid-4">
              <div class="field">
                <span class="field-label">Date:</span> ${logData.date || 'N/A'}
              </div>
              <div class="field">
                <span class="field-label">From:</span> ${logData.fromHour || 'N/A'}
              </div>
              <div class="field">
                <span class="field-label">To:</span> ${logData.toHour || 'N/A'}
              </div>
              <div class="field">
                <span class="field-label">Location:</span> ${selectedLogEntry.location || 'N/A'}
              </div>
            </div>
            <div class="field">
              <span class="field-label">AT:</span> ${selectedLogEntry.at || 'N/A'}
            </div>
            ${logData.categories && logData.categories.length > 0 ? `
              <div class="field">
                <span class="field-label">Remarks:</span> ${logData.categories.join(', ')}
              </div>
            ` : ''}
          </div>
      `;

      // Tank Levels Section
      if (logData.tankLevels && logData.tankLevels.length > 0) {
        pdfContent += `
          <div class="section">
            <div class="section-title">Tank Levels</div>
            <table class="table">
              <thead>
                <tr>
                  <th>Tank</th>
                  <th>Reading Time</th>
                  <th>Sounding (cm)</th>
                  <th>Volume</th>
                </tr>
              </thead>
              <tbody>
                ${logData.tankLevels.map(tank => `
                  <tr>
                    <td>${tank.tank || 'N/A'}</td>
                    <td>${tank.readingTime || 'N/A'}</td>
                    <td>${tank.sounding || 'N/A'}</td>
                    <td>${tank.volume || 'N/A'} ${tank.unit || 'MT'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      // Fluid Transfers Section
      if (logData.fluidTransfers && logData.fluidTransfers.length > 0) {
        pdfContent += `
          <div class="section">
            <div class="section-title">Fluid Transfers</div>
            <table class="table">
              <thead>
                <tr>
                  <th>Fluid Type</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Time</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                ${logData.fluidTransfers.map(transfer => `
                  <tr>
                    <td>${transfer.fluidType || 'N/A'}</td>
                    <td>${transfer.fromLocation || 'N/A'}</td>
                    <td>${transfer.toLocation || 'N/A'}</td>
                    <td>${transfer.startHour || 'N/A'} - ${transfer.stopHour || 'N/A'}</td>
                    <td>${transfer.quantity || 'N/A'} ${transfer.unit || 'MT'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      // Notes Section
      if (logData.notes) {
        pdfContent += `
          <div class="section">
            <div class="section-title">Notes & Remarks</div>
            <div class="notes">${logData.notes}</div>
          </div>
        `;
      }

      // Footer
      pdfContent += `
          <div class="footer">
            <div class="grid-2">
              <div>
                <strong>Author:</strong> ${selectedLogEntry.author || 'N/A'}<br>
                <strong>Role:</strong> ${selectedLogEntry.role || 'N/A'}
              </div>
              <div style="text-align: right;">
                <strong>Generated on:</strong> ${new Date().toLocaleDateString()}<br>
                <strong>Time:</strong> ${new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      // Create and download as HTML file (users can save as PDF)
      const blob = new Blob([pdfContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${selectedLogBook.replace(/\s+/g, '_')}_${logData.date || 'entry'}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      // Show instructions for PDF
      setTimeout(() => {
        alert('File downloaded as HTML. To save as PDF:\n1. Open the downloaded file\n2. Press Ctrl+P (Print)\n3. Choose "Save as PDF" as printer\n4. Click Save');
      }, 1000);

    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Error exporting entry. Please try again.');
    }
  };

  const handleEdit = () => {
    if (!selectedLogEntry) return;
    
    try {
      const logData = typeof selectedLogEntry.content === 'string' 
        ? JSON.parse(selectedLogEntry.content)
        : selectedLogEntry.content;

      // Load data into form
      setEngineLogData({
        date: logData.date || new Date().toISOString().split('T')[0],
        fromHour: logData.fromHour || '',
        toHour: logData.toHour || '',
        location: selectedLogEntry.location || '',
        at: selectedLogEntry.at || '',
        categories: logData.categories || [],
        tankLevels: logData.tankLevels || [],
        fluidTransfers: logData.fluidTransfers || [],
        operationLogs: logData.operationLogs || [],
        maintenanceLogs: logData.maintenanceLogs || [],
        dailyConsumptions: logData.dailyConsumptions || [],
        notes: logData.notes || ''
      });
      
      // Set author info
      if (selectedLogEntry.role === 'Manual Entry') {
        setUseLoggedInUser(false);
        setManualAuthor(selectedLogEntry.author);
      } else {
        setUseLoggedInUser(true);
        setManualAuthor('');
      }
      
      // Navigate to edit form
      setCurrentView('logbook-add');
      
    } catch (error) {
      console.error('Error loading entry for edit:', error);
      alert('Error loading entry for editing. Please try again.');
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Ship className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Fleet Management</h1>
            <p className="text-gray-600 mt-2">Sign in to manage your maritime fleet</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
              <input
                type="text"
                value={loginForm.username}
                onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="Enter your username"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="Enter your password"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-200 font-medium"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Format date and time for display
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Function to render sidebar
  const renderSidebar = () => {
    return (
      <aside className={`bg-white shadow-lg ${sidebarOpen ? 'w-64' : 'w-16'} transition-all duration-300 fixed h-full z-10`}>
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
              <Anchor className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-gray-800">SulinaLogistics</h1>
                <p className="text-xs text-gray-500">Fleet Management</p>
              </div>
            )}
          </div>
        </div>
        <nav className="mt-6 px-4">
          <div className="space-y-2">
            <button 
              onClick={() => {
                setCurrentView('dashboard');
                setSelectedCategory(null);
                setSelectedEquipment(null);
                setLogBooksView('equipment');
                setSelectedLogBook(null);
                setFilterDate('');
                setSelectedLogEntry(null);
                setEngineLogData({
                  date: new Date().toISOString().split('T')[0],
                  fromHour: '',
                  toHour: '',
                  location: '',
                  at: '',
                  categories: [],
                  tankLevels: [],
                  fluidTransfers: [],
                  operationLogs: [],
                  maintenanceLogs: [],
                  dailyConsumptions: [],
                  notes: ''
                });
                setUseLoggedInUser(true);
                setManualAuthor('');
              }}
              className={`w-full flex items-center px-4 py-3 rounded-lg transition ${
                currentView === 'dashboard' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Home className="w-5 h-5 mr-3" />
              {sidebarOpen && "Dashboard"}
            </button>
            {(currentView === 'category' || selectedEquipment || currentView === 'logbooks' || currentView === 'logbook-view' || currentView === 'logbook-add' || currentView === 'logbook-detail') && (
              <button 
                onClick={() => {
                  setCurrentView('category');
                  setSelectedEquipment(null);
                  setLogBooksView('equipment');
                  setSelectedLogBook(null);
                  setFilterDate('');
                  setSelectedLogEntry(null);
                  setEngineLogData({
                    date: new Date().toISOString().split('T')[0],
                    fromHour: '',
                    toHour: '',
                    location: '',
                    at: '',
                    categories: [],
                    tankLevels: [],
                    fluidTransfers: [],
                    operationLogs: [],
                    maintenanceLogs: [],
                    dailyConsumptions: [],
                    notes: ''
                  });
                  setUseLoggedInUser(true);
                  setManualAuthor('');
                }}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition ${
                  currentView === 'category' && !selectedEquipment ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Ship className="w-5 h-5 mr-3" />
                {sidebarOpen && "Fleet Management"}
              </button>
            )}
            {selectedEquipment && (
              <>
                <button 
                  className="w-full flex items-center px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition"
                >
                  <Shield className="w-5 h-5 mr-3" />
                  {sidebarOpen && "Certificates"}
                </button>
                <button 
                  className="w-full flex items-center px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition"
                >
                  <Settings className="w-5 h-5 mr-3" />
                  {sidebarOpen && "PMS"}
                </button>
                <button 
                  className="w-full flex items-center px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition"
                >
                  <ClipboardList className="w-5 h-5 mr-3" />
                  {sidebarOpen && "Procurement"}
                </button>
                <button 
                  className="w-full flex items-center px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition"
                >
                  <File className="w-5 h-5 mr-3" />
                  {sidebarOpen && "Checklists"}
                </button>
                <button 
                  className="w-full flex items-center px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition"
                >
                  <FileText className="w-5 h-5 mr-3" />
                  {sidebarOpen && "Reports"}
                </button>
                <button 
                  onClick={() => {
                    setCurrentView('logbooks');
                    setLogBooksView('equipment');
                    setSelectedLogBook(null);
                    setFilterDate('');
                    setSelectedLogEntry(null);
                    setEngineLogData({
                      date: new Date().toISOString().split('T')[0],
                      fromHour: '',
                      toHour: '',
                      location: '',
                      at: '',
                      categories: [],
                      tankLevels: [],
                      fluidTransfers: [],
                      operationLogs: [],
                      maintenanceLogs: [],
                      dailyConsumptions: [],
                      notes: ''
                    });
                    setUseLoggedInUser(true);
                    setManualAuthor('');
                  }}
                  className={`w-full flex items-center px-4 py-3 rounded-lg transition ${
                    currentView === 'logbooks' && logBooksView === 'equipment' ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <BookOpen className="w-5 h-5 mr-3" />
                  {sidebarOpen && "Log Books"}
                </button>
              </>
            )}
          </div>
        </nav>
        <div className="absolute bottom-0 w-full border-t border-gray-200 p-4">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mr-3">
              <User className="w-5 h-5 text-gray-600" />
            </div>
            {sidebarOpen && (
              <div>
                <p className="font-medium text-gray-800">{currentUser.name}</p>
                <p className="text-xs text-gray-500">{currentUser.role}</p>
              </div>
            )}
          </div>
          <div className="mb-4">
            {sidebarOpen ? (
              <div className="text-center">
                <div className="text-lg font-bold text-gray-800">{formatTime(currentTime)}</div>
                <div className="text-xs text-gray-500">{formatDate(currentTime)}</div>
              </div>
            ) : (
              <div className="text-center">
                <div className="text-sm font-bold text-gray-800">{currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            )}
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
          >
            <LogOut className="w-5 h-5 mr-3" />
            {sidebarOpen && "Sign Out"}
          </button>
        </div>
      </aside>
    );
  };

  const renderDashboard = () => {
    const totals = {
      fleet: getTotalFleetCount(),
      certificates: getTotalCertificates(),
      expiringSoon: getTotalExpiringSoon(),
      maintenancePending: getTotalMaintenancePending()
    };
    return (
      <div className="flex h-screen bg-gray-50">
        {renderSidebar()}
        <main className={`ml-0 ${sidebarOpen ? 'ml-64' : 'ml-16'} flex-1 p-6 overflow-y-auto`}>
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
                <p className="text-gray-600">Welcome back, {currentUser.name}! Here's your fleet overview.</p>
              </div>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center">
                <Plus className="w-5 h-5 mr-2" />
                Add Equipment
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Fleet</p>
                  <p className="text-2xl font-bold text-gray-800">{totals.fleet}</p>
                  <p className="text-xs text-green-600">+2 this month</p>
                  <p className="text-xs text-gray-500">Active vessels</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Ship className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Certificates</p>
                  <p className="text-2xl font-bold text-gray-800">{totals.certificates}</p>
                  <p className="text-xs text-gray-500">Total certificates</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Expiring Soon</p>
                  <p className="text-2xl font-bold text-gray-800">{totals.expiringSoon}</p>
                  <p className="text-xs text-gray-500">Within 30 days</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Maintenance</p>
                  <p className="text-2xl font-bold text-gray-800">{totals.maintenancePending}</p>
                  <p className="text-xs text-gray-500">Pending tasks</p>
                </div>
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Settings className="w-6 h-6 text-gray-600" />
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">Fleet Categories Overview</h2>
                <button className="text-blue-600 text-sm hover:text-blue-800">View Fleet Categories →</button>
              </div>
              <div className="space-y-4">
                <div 
                  key="barge-category"
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                  onClick={() => {
                    setSelectedCategory('Barge');
                    setCurrentView('category');
                    setSelectedEquipment(null);
                    setLogBooksView('equipment');
                    setSelectedLogBook(null);
                    setFilterDate('');
                    setSelectedLogEntry(null);
                    setEngineLogData({
                      date: new Date().toISOString().split('T')[0],
                      fromHour: '',
                      toHour: '',
                      location: '',
                      at: '',
                      categories: [],
                      tankLevels: [],
                      fluidTransfers: [],
                      operationLogs: [],
                      maintenanceLogs: [],
                      dailyConsumptions: [],
                      notes: ''
                    });
                    setUseLoggedInUser(true);
                    setManualAuthor('');
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                        <Ship className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800">Barges</h3>
                        <p className="text-sm text-gray-500">Maritime vessels</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                        {mockFleetData.barges.length} units
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Total Certificates:</p>
                      <p className="font-medium">{getCategoryTotals('Barge').certificates}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Expiring Soon:</p>
                      <p className="font-medium">{getCategoryTotals('Barge').expiringSoon}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Maintenance:</p>
                      <p className="font-medium">{getCategoryTotals('Barge').maintenancePending}</p>
                    </div>
                  </div>
                </div>
                <div 
                  key="loader-category"
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                  onClick={() => {
                    setSelectedCategory('Loader');
                    setCurrentView('category');
                    setSelectedEquipment(null);
                    setLogBooksView('equipment');
                    setSelectedLogBook(null);
                    setFilterDate('');
                    setSelectedLogEntry(null);
                    setEngineLogData({
                      date: new Date().toISOString().split('T')[0],
                      fromHour: '',
                      toHour: '',
                      location: '',
                      at: '',
                      categories: [],
                      tankLevels: [],
                      fluidTransfers: [],
                      operationLogs: [],
                      maintenanceLogs: [],
                      dailyConsumptions: [],
                      notes: ''
                    });
                    setUseLoggedInUser(true);
                    setManualAuthor('');
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                        <LoaderIcon className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800">Loaders</h3>
                        <p className="text-sm text-gray-500">Heavy equipment</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                        {mockFleetData.loaders.length} units
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Total Certificates:</p>
                      <p className="font-medium">{getCategoryTotals('Loader').certificates}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Expiring Soon:</p>
                      <p className="font-medium">{getCategoryTotals('Loader').expiringSoon}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Maintenance:</p>
                      <p className="font-medium">{getCategoryTotals('Loader').maintenancePending}</p>
                    </div>
                  </div>
                </div>
                <div 
                  key="car-category"
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                  onClick={() => {
                    setSelectedCategory('Car');
                    setCurrentView('category');
                    setSelectedEquipment(null);
                    setLogBooksView('equipment');
                    setSelectedLogBook(null);
                    setFilterDate('');
                    setSelectedLogEntry(null);
                    setEngineLogData({
                      date: new Date().toISOString().split('T')[0],
                      fromHour: '',
                      toHour: '',
                      location: '',
                      at: '',
                      categories: [],
                      tankLevels: [],
                      fluidTransfers: [],
                      operationLogs: [],
                      maintenanceLogs: [],
                      dailyConsumptions: [],
                      notes: ''
                    });
                    setUseLoggedInUser(true);
                    setManualAuthor('');
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                        <Car className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800">Cars</h3>
                        <p className="text-sm text-gray-500">Company vehicles</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                        {mockFleetData.cars.length} units
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Total Certificates:</p>
                      <p className="font-medium">{getCategoryTotals('Car').certificates}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Expiring Soon:</p>
                      <p className="font-medium">{getCategoryTotals('Car').expiringSoon}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Maintenance:</p>
                      <p className="font-medium">{getCategoryTotals('Car').maintenancePending}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition">
                    <Plus className="w-5 h-5 mr-3" />
                    Add New Equipment
                  </button>
                  <button className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition">
                    <Shield className="w-5 h-5 mr-3" />
                    New Certificate
                  </button>
                  <button className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition">
                    <Settings className="w-5 h-5 mr-3" />
                    Schedule Maintenance
                  </button>
                  <button className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition">
                    <CheckSquare className="w-5 h-5 mr-3" />
                    Create Checklist
                  </button>
                  <button 
                    onClick={() => {
                      setCurrentView('logbooks');
                      setLogBooksView('all');
                      setSelectedLogBook(null);
                      setFilterDate('');
                      setSelectedLogEntry(null);
                      setEngineLogData({
                        date: new Date().toISOString().split('T')[0],
                        fromHour: '',
                        toHour: '',
                        location: '',
                        at: '',
                        categories: [],
                        tankLevels: [],
                        fluidTransfers: [],
                        operationLogs: [],
                        maintenanceLogs: [],
                        dailyConsumptions: [],
                        notes: ''
                      });
                      setUseLoggedInUser(true);
                      setManualAuthor('');
                    }}
                    className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                  >
                    <BookOpen className="w-5 h-5 mr-3" />
                    View Log Books
                  </button>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Alerts</h3>
                <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-lg">
                  <div className="flex items-start">
                    <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 mr-2" />
                    <div>
                      <p className="font-medium text-orange-800">3 certificates expiring soon</p>
                      <p className="text-orange-700 text-sm">Review and renew before expiry</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  };

  const renderCategoryView = () => {
    const categoryData = getCategoryData(selectedCategory);
    const totals = getCategoryTotals(selectedCategory);
    return (
      <div className="flex h-screen bg-gray-50">
        {renderSidebar()}
        <main className={`ml-0 ${sidebarOpen ? 'ml-64' : 'ml-16'} flex-1 p-6 overflow-y-auto`}>
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{selectedCategory} Management</h1>
                <p className="text-gray-600">Manage your {selectedCategory.toLowerCase()} fleet</p>
              </div>
              <button 
                onClick={() => {
                  setCurrentView('dashboard');
                  setSelectedCategory(null);
                  setSelectedEquipment(null);
                  setLogBooksView('equipment');
                  setSelectedLogBook(null);
                  setFilterDate('');
                  setSelectedLogEntry(null);
                  setEngineLogData({
                    date: new Date().toISOString().split('T')[0],
                    fromHour: '',
                    toHour: '',
                    location: '',
                    at: '',
                    categories: [],
                    tankLevels: [],
                    fluidTransfers: [],
                    operationLogs: [],
                    maintenanceLogs: [],
                    dailyConsumptions: [],
                    notes: ''
                  });
                  setUseLoggedInUser(true);
                  setManualAuthor('');
                }}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                ← Back to Dashboard
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total {selectedCategory}s</p>
                  <p className="text-2xl font-bold text-gray-800">{totals.fleet}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  {selectedCategory === 'Barge' && <Ship className="w-6 h-6 text-blue-600" />}
                  {selectedCategory === 'Loader' && <LoaderIcon className="w-6 h-6 text-blue-600" />}
                  {selectedCategory === 'Car' && <Car className="w-6 h-6 text-blue-600" />}
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Certificates</p>
                  <p className="text-2xl font-bold text-gray-800">{totals.certificates}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Expiring Soon</p>
                  <p className="text-2xl font-bold text-gray-800">{totals.expiringSoon}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Maintenance</p>
                  <p className="text-2xl font-bold text-gray-800">{totals.maintenancePending}</p>
                </div>
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Settings className="w-6 h-6 text-gray-600" />
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">{selectedCategory} List</h2>
              </div>
              <div className="space-y-4">
                {categoryData.map((equipment) => (
                  <div 
                    key={equipment.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                    onClick={() => {
                      setSelectedEquipment(equipment);
                      setCurrentView('equipment');
                      setLogBooksView('equipment');
                      setSelectedLogBook(null);
                      setFilterDate('');
                      setSelectedLogEntry(null);
                      setEngineLogData({
                        date: new Date().toISOString().split('T')[0],
                        fromHour: '',
                        toHour: '',
                        location: '',
                        at: '',
                        categories: [],
                        tankLevels: [],
                        fluidTransfers: [],
                        operationLogs: [],
                        maintenanceLogs: [],
                        dailyConsumptions: [],
                        notes: ''
                      });
                      setUseLoggedInUser(true);
                      setManualAuthor('');
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                          {selectedCategory === 'Barge' && <Ship className="w-5 h-5 text-blue-600" />}
                          {selectedCategory === 'Loader' && <LoaderIcon className="w-5 h-5 text-blue-600" />}
                          {selectedCategory === 'Car' && <Car className="w-5 h-5 text-blue-600" />}
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">{equipment.name}</h3>
                          <p className="text-sm text-gray-500">{equipment.type}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                          {equipment.particulars.location || 'Unknown'}
                        </span>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Registration:</p>
                        <p className="font-medium">{equipment.registration}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Built:</p>
                        <p className="font-medium">{equipment.particulars.yearBuilt || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Capacity:</p>
                        <p className="font-medium">{equipment.particulars.capacity || equipment.particulars.mileage || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition">
                    <Plus className="w-5 h-5 mr-3" />
                    Add New {selectedCategory}
                  </button>
                  <button className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition">
                    <Shield className="w-5 h-5 mr-3" />
                    Manage Certificates
                  </button>
                  <button className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition">
                    <Settings className="w-5 h-5 mr-3" />
                    Schedule Maintenance
                  </button>
                  <button 
                    onClick={() => {
                      setCurrentView('logbooks');
                      setLogBooksView('all');
                      setSelectedLogBook(null);
                      setFilterDate('');
                      setSelectedLogEntry(null);
                      setEngineLogData({
                        date: new Date().toISOString().split('T')[0],
                        fromHour: '',
                        toHour: '',
                        location: '',
                        at: '',
                        categories: [],
                        tankLevels: [],
                        fluidTransfers: [],
                        operationLogs: [],
                        maintenanceLogs: [],
                        dailyConsumptions: [],
                        notes: ''
                      });
                      setUseLoggedInUser(true);
                      setManualAuthor('');
                    }}
                    className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                  >
                    <BookOpen className="w-5 h-5 mr-3" />
                    View Log Books
                  </button>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Alerts</h3>
                {totals.expiringSoon > 0 ? (
                  <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-lg">
                    <div className="flex items-start">
                      <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 mr-2" />
                      <div>
                        <p className="font-medium text-orange-800">{totals.expiringSoon} certificates expiring soon</p>
                        <p className="text-orange-700 text-sm">Review and renew before expiry</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-500 text-sm">No alerts at the moment</div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  };

  const renderEquipmentView = () => {
    if (!selectedEquipment) return null;
    return (
      <div className="flex h-screen bg-gray-50">
        {renderSidebar()}
        <main className={`ml-0 ${sidebarOpen ? 'ml-64' : 'ml-16'} flex-1 p-6 overflow-y-auto`}>
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{selectedEquipment.name}</h1>
                <p className="text-gray-600">{selectedEquipment.type} • {selectedEquipment.registration}</p>
              </div>
              <button 
                onClick={() => {
                  setCurrentView('category');
                  setSelectedEquipment(null);
                  setLogBooksView('equipment');
                  setSelectedLogBook(null);
                  setFilterDate('');
                  setSelectedLogEntry(null);
                  setEngineLogData({
                    date: new Date().toISOString().split('T')[0],
                    fromHour: '',
                    toHour: '',
                    location: '',
                    at: '',
                    categories: [],
                    tankLevels: [],
                    fluidTransfers: [],
                    operationLogs: [],
                    maintenanceLogs: [],
                    dailyConsumptions: [],
                    notes: ''
                  });
                  setUseLoggedInUser(true);
                  setManualAuthor('');
                }}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                ← Back to {selectedCategory}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Certificates</p>
                  <p className="text-2xl font-bold text-gray-800">{selectedEquipment.certificates}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Expiring Soon</p>
                  <p className="text-2xl font-bold text-gray-800">{selectedEquipment.expiringSoon}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Reports</p>
                  <p className="text-2xl font-bold text-gray-800">{selectedEquipment.reports}</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Maintenance</p>
                  <p className="text-2xl font-bold text-gray-800">{selectedEquipment.maintenancePending}</p>
                </div>
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Settings className="w-6 h-6 text-gray-600" />
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Equipment Particulars</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.entries(selectedEquipment.particulars).map(([key, value]) => (
                  <div key={key} className="flex justify-between py-2 border-b border-gray-200">
                    <span className="font-medium text-gray-700 capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                    <span className="text-gray-900">{value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition">
                  <Shield className="w-5 h-5 mr-3" />
                  View Certificates
                </button>
                <button className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition">
                  <FileText className="w-5 h-5 mr-3" />
                  Create Report
                </button>
                <button className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition">
                  <Settings className="w-5 h-5 mr-3" />
                  Schedule Maintenance
                </button>
                <button 
                  onClick={() => {
                    setCurrentView('logbooks');
                    setLogBooksView('equipment');
                    setSelectedLogBook(null);
                    setFilterDate('');
                    setSelectedLogEntry(null);
                    setEngineLogData({
                      date: new Date().toISOString().split('T')[0],
                      fromHour: '',
                      toHour: '',
                      location: '',
                      at: '',
                      categories: [],
                      tankLevels: [],
                      fluidTransfers: [],
                      operationLogs: [],
                      maintenanceLogs: [],
                      dailyConsumptions: [],
                      notes: ''
                    });
                    setUseLoggedInUser(true);
                    setManualAuthor('');
                  }}
                  className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                >
                  <BookOpen className="w-5 h-5 mr-3" />
                  View Log Books
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  };

  const renderLogBooksView = () => {
    let logBooksToDisplay = [];
    let title = '';
    let backButtonAction = () => {};
    if (logBooksView === 'equipment' && selectedEquipment) {
      logBooksToDisplay = selectedEquipment.logBooksList.map(name => ({ name, equipment: selectedEquipment.name, type: selectedEquipment.type }));
      title = `${selectedEquipment.name} Log Books`;
      backButtonAction = () => {
        setCurrentView('equipment');
        setLogBooksView('equipment');
        setSelectedLogBook(null);
        setFilterDate('');
        setSelectedLogEntry(null);
        setEngineLogData({
          date: new Date().toISOString().split('T')[0],
          fromHour: '',
          toHour: '',
          location: '',
          at: '',
          categories: [],
          tankLevels: [],
          fluidTransfers: [],
          operationLogs: [],
          maintenanceLogs: [],
          dailyConsumptions: [],
          notes: ''
        });
        setUseLoggedInUser(true);
        setManualAuthor('');
      };
    } else {
      logBooksToDisplay = getAllLogBooks();
      title = "All Log Books";
      backButtonAction = () => {
        if (selectedEquipment) {
          setCurrentView('equipment');
        } else if (selectedCategory) {
          setCurrentView('category');
        } else {
          setCurrentView('dashboard');
        }
        setLogBooksView('equipment');
        setSelectedLogBook(null);
        setFilterDate('');
        setSelectedLogEntry(null);
        setEngineLogData({
          date: new Date().toISOString().split('T')[0],
          fromHour: '',
          toHour: '',
          location: '',
          at: '',
          categories: [],
          tankLevels: [],
          fluidTransfers: [],
          operationLogs: [],
          maintenanceLogs: [],
          dailyConsumptions: [],
          notes: ''
        });
        setUseLoggedInUser(true);
        setManualAuthor('');
      };
    }
    return (
      <div className="flex h-screen bg-gray-50">
        {renderSidebar()}
        <main className={`ml-0 ${sidebarOpen ? 'ml-64' : 'ml-16'} flex-1 p-6 overflow-y-auto`}>
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
                <p className="text-gray-600">
                  {logBooksView === 'equipment' && selectedEquipment 
                    ? `Manage log books for ${selectedEquipment.name}` 
                    : 'Manage log books for your fleet'}
                </p>
              </div>
              <button 
                onClick={backButtonAction}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                ← Back
              </button>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow p-6">
            <div className="space-y-4">
              {logBooksToDisplay.map((logBook, index) => (
                <div 
                  key={index}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-gray-800">{logBook.name}</h3>
                      {logBooksView === 'all' && (
                        <p className="text-sm text-gray-500">{logBook.equipment} • {logBook.type}</p>
                      )}
                    </div>
                    <div className="space-x-2">
                      <button 
                        onClick={() => {
                          setSelectedLogBook(logBook.name);
                          setCurrentView('logbook-view');
                          setFilterDate('');
                          setSelectedLogEntry(null);
                          setEngineLogData({
                            date: new Date().toISOString().split('T')[0],
                            fromHour: '',
                            toHour: '',
                            location: '',
                            at: '',
                            categories: [],
                            tankLevels: [],
                            fluidTransfers: [],
                            operationLogs: [],
                            maintenanceLogs: [],
                            dailyConsumptions: [],
                            notes: ''
                          });
                          setUseLoggedInUser(true);
                          setManualAuthor('');
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
                      >
                        View
                      </button>
                      <button 
                        onClick={() => {
                          setSelectedLogBook(logBook.name);
                          setCurrentView('logbook-add');
                          setEngineLogData({
                            date: new Date().toISOString().split('T')[0],
                            fromHour: '',
                            toHour: '',
                            location: '',
                            at: '',
                            categories: [],
                            tankLevels: [],
                            fluidTransfers: [],
                            operationLogs: [],
                            maintenanceLogs: [],
                            dailyConsumptions: [],
                            notes: ''
                          });
                          setUseLoggedInUser(true);
                          setManualAuthor('');
                        }}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm"
                      >
                        Add Entry
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  };

  const renderLogBookView = () => {
    if (!selectedLogBook) return null;
    const entries = logEntries[selectedLogBook] || [];
    const filteredEntries = filterDate 
      ? entries.filter(entry => entry.date === filterDate)
      : entries;
    const formatDateForDisplay = (dateString) => {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    };
    return (
      <div className="flex h-screen bg-gray-50">
        {renderSidebar()}
        <main className={`ml-0 ${sidebarOpen ? 'ml-64' : 'ml-16'} flex-1 p-6 overflow-y-auto`}>
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{selectedLogBook}</h1>
                <p className="text-gray-600">
                  {selectedEquipment 
                    ? `Manage ${selectedLogBook.split(' ')[2] || 'Log'} for ${selectedEquipment.name}`
                    : 'View log book entries'}
                </p>
              </div>
              <button 
                onClick={() => setCurrentView('logbooks')}
                className="text-blue-600 hover:text-blue-800 font-medium flex items-center"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back to Log Books
              </button>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Filter className="w-5 h-5 text-gray-500 mr-2" />
                <label htmlFor="dateFilter" className="text-sm font-medium text-gray-700 mr-2">Filter by Date:</label>
                <input
                  type="date"
                  id="dateFilter"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow p-6">
            {filteredEntries.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  {filterDate ? 'No entries found for this date.' : 'No log entries yet. Add your first entry!'}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredEntries.map((entry) => (
                  <div key={entry.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center mb-1">
                          <h3 className="font-bold text-gray-800">
                            {formatDateForDisplay(entry.date)} - {selectedLogBook} #{entry.id}
                          </h3>
                          {entry.categories && entry.categories.length > 0 && (
                            <div className="ml-4 flex flex-wrap gap-1">
                              {entry.categories.map(cat => (
                                <span 
                                  key={cat} 
                                  className={`px-2 py-1 rounded text-xs font-bold ${categoryColors[cat] || 'bg-gray-500 text-white'}`}
                                >
                                  {cat}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">
                          By {entry.author} • {entry.role} • {entry.location || 'Port/Anchor'} AT: {entry.at || 'N/A'}
                        </p>
                      </div>
                      <div className="space-x-2">
                        <button 
                          onClick={() => {
                            setSelectedLogEntry(entry);
                            setCurrentView('logbook-detail');
                          }}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition"
                        >
                          View Details
                        </button>
                        <button 
                          onClick={handleExportPDF}
                          className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700 transition flex items-center"
                        >
                          <Download className="w-3 h-3 mr-1" />
                          Export PDF
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    );
  };

  const renderLogBookDetail = () => {
    if (!selectedLogEntry) return null;
    
    let logData;
    try {
      logData = typeof selectedLogEntry.content === 'string' 
        ? JSON.parse(selectedLogEntry.content)
        : selectedLogEntry.content;
    } catch (error) {
      logData = { notes: selectedLogEntry.content };
    }

    return (
      <div className="flex h-screen bg-gray-50">
        {renderSidebar()}
        <main className={`ml-0 ${sidebarOpen ? 'ml-64' : 'ml-16'} flex-1 p-6 overflow-y-auto`}>
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Log Entry Details</h1>
                <p className="text-gray-600">Detailed view of the log entry</p>
              </div>
              <div className="space-x-2">
                <button 
                  onClick={handlePrint}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center"
                >
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </button>
                <button 
                  onClick={handleExportPDF}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition flex items-center"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export PDF
                </button>
                <button 
                  onClick={handleEdit}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                >
                  Edit
                </button>
                <button 
                  onClick={() => setCurrentView('logbook-view')}
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition flex items-center"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Back
                </button>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow p-6 max-w-4xl mx-auto">
            <div className="border-2 border-gray-200 p-6">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-center mb-4">{selectedLogBook}</h2>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div><strong>Date:</strong> {logData.date || 'N/A'}</div>
                  <div><strong>From:</strong> {logData.fromHour || 'N/A'}</div>
                  <div><strong>To:</strong> {logData.toHour || 'N/A'}</div>
                  <div><strong>Location:</strong> {selectedLogEntry.location || 'N/A'}</div>
                  <div><strong>AT:</strong> {selectedLogEntry.at || 'N/A'}</div>
                </div>
                {logData.categories && logData.categories.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {logData.categories.map(cat => (
                      <span 
                        key={cat} 
                        className={`px-2 py-1 rounded text-xs font-bold ${categoryColors[cat] || 'bg-gray-500 text-white'}`}
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {logData.tankLevels && logData.tankLevels.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-bold mb-2">Tank Level</h3>
                  <div className="space-y-2">
                    {logData.tankLevels.map((tank, idx) => (
                      <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-2 text-sm py-2 border-t">
                        <div><strong>Tank:</strong> {tank.tank || 'N/A'}</div>
                        <div><strong>Reading Time:</strong> {tank.readingTime || 'N/A'}</div>
                        <div><strong>Sounding:</strong> {tank.sounding || 'N/A'} cm</div>
                        <div><strong>Volume:</strong> {tank.volume || 'N/A'} ${tank.unit || 'MT'}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {logData.fluidTransfers && logData.fluidTransfers.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-bold mb-2">Fluid Transfer</h3>
                  <div className="space-y-2">
                    {logData.fluidTransfers.map((transfer, idx) => (
                      <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm py-2 border-t">
                        <div><strong>Fluid Type:</strong> {transfer.fluidType || 'N/A'}</div>
                        <div><strong>From:</strong> {transfer.fromLocation || 'N/A'} → <strong>To:</strong> {transfer.toLocation || 'N/A'}</div>
                        <div><strong>Time:</strong> {transfer.startHour || 'N/A'} - {transfer.stopHour || 'N/A'}</div>
                        <div><strong>Quantity:</strong> {transfer.quantity || 'N/A'} ${transfer.unit || 'MT'}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {logData.notes && (
                <div className="mb-6">
                  <h3 className="font-bold mb-2">Notes & Remarks</h3>
                  <p className="text-sm whitespace-pre-line bg-gray-50 p-3 rounded">{logData.notes}</p>
                </div>
              )}

              <div className="border-t pt-4">
                <p className="text-sm"><strong>Author:</strong> {selectedLogEntry.author || 'N/A'}</p>
                <p className="text-sm"><strong>Role:</strong> {selectedLogEntry.role || 'N/A'}</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  };

  const renderLogBookAdd = () => {
    if (!selectedLogBook) return null;
    const isEngineLogBook = selectedLogBook.includes('Engine Log Book');
    if (!isEngineLogBook) {
      return (
        <div className="flex h-screen bg-gray-50">
          {renderSidebar()}
          <main className={`ml-0 ${sidebarOpen ? 'ml-64' : 'ml-16'} flex-1 p-6 overflow-y-auto`}>
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">Add Log Entry</h1>
                  <p className="text-gray-600">Add new entry to ${selectedLogBook}</p>
                </div>
                <button 
                  onClick={() => setCurrentView('logbooks')}
                  className="text-blue-600 hover:text-blue-800 font-medium flex items-center"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Back to Log Books
                </button>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow p-6 max-w-2xl mx-auto">
              <form onSubmit={handleAddLogEntry} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date *</label>
                  <input
                    type="date"
                    value={engineLogData.date}
                    onChange={(e) => setEngineLogData({...engineLogData, date: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Log Entry Content *</label>
                  <textarea
                    value={engineLogData.notes}
                    onChange={(e) => setEngineLogData({...engineLogData, notes: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-32"
                    placeholder="Enter your log entry details..."
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <select
                    value={engineLogData.location}
                    onChange={(e) => setEngineLogData({...engineLogData, location: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select Location</option>
                    <option value="Port">Port</option>
                    <option value="Anchor">Anchor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">AT</label>
                  <input
                    type="text"
                    value={engineLogData.at}
                    onChange={(e) => setEngineLogData({...engineLogData, at: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter location details"
                  />
                </div>
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-medium flex-1"
                  >
                    Save Log Entry
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentView('logbooks')}
                    className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 transition font-medium flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </main>
        </div>
      );
    }

    const tankOptions = [
      'DO Storage Tk. 10C',
      'DO Service Tk. 8',
      'DO Service Tk. 9',
      'DO Service Cummins 1',
      'DO Service Perkins 2',
      'DO Service Perkins 3',
      'Bilge & Sewage Tk. 7',
      'Oily Tank E/R',
      'Oily Tank Deck'
    ];
    const fluidTypes = ['Diesel', 'Bilge & Sewage', 'Oily Water'];
    const generatorOptions = [
      'SDG Stager',
      'DG VM 220',
      'DG VM 1',
      'DG VM 2',
      'DDG 1 (Cummins)',
      'DDG 2 (Perkins)',
      'DDG 3 (Perkins)'
    ];
    const replacedOptions = [
      'Oil',
      'Oil Filter',
      'Fuel Filter',
      'Tank Suction Filter',
      'Air Filter',
      'Antifreeze',
      'Drive Belt'
    ];
    const consumptionTypes = ['Diesel', 'Oil', 'Antifreeze', 'Chemicals', 'Grease'];
    const oilTypes = ['15W40', 'H46', 'S100', 'EPR 220'];
    const headerCategories = ['Bunker', 'Sewage', 'Garbage', 'Shifting', 'Oil', 'Materials', 'Ballast'];

    return (
      <div className="flex h-screen bg-gray-50">
        {renderSidebar()}
        <main className={`ml-0 ${sidebarOpen ? 'ml-64' : 'ml-16'} flex-1 p-6 overflow-y-auto`}>
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Add Engine Log Entry</h1>
                <p className="text-gray-600">Add new entry to ${selectedLogBook}</p>
              </div>
              <button 
                onClick={() => setCurrentView('logbooks')}
                className="text-blue-600 hover:text-blue-800 font-medium flex items-center"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back to Log Books
              </button>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow p-6 max-w-4xl mx-auto">
            <form onSubmit={handleAddLogEntry} className="space-y-8">
              {/* Header Section */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h3 className="text-lg font-bold text-blue-800 mb-4">Header Information *</h3>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                    <input
                      type="date"
                      value={engineLogData.date}
                      onChange={(e) => setEngineLogData({...engineLogData, date: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">From *</label>
                    <input
                      type="text"
                      value={engineLogData.fromHour}
                      onChange={(e) => setEngineLogData({...engineLogData, fromHour: keepOnlyDigits(e.target.value)})}
                      onBlur={(e) => setEngineLogData({...engineLogData, fromHour: formatToHHMM(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="HHMM or HH:MM"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">To *</label>
                    <input
                      type="text"
                      value={engineLogData.toHour}
                      onChange={(e) => setEngineLogData({...engineLogData, toHour: keepOnlyDigits(e.target.value)})}
                      onBlur={(e) => setEngineLogData({...engineLogData, toHour: formatToHHMM(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="HHMM or HH:MM"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                    <select
                      value={engineLogData.location}
                      onChange={(e) => setEngineLogData({...engineLogData, location: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select...</option>
                      <option value="Port">Port</option>
                      <option value="Anchor">Anchor</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">AT *</label>
                    <input
                      type="text"
                      value={engineLogData.at}
                      onChange={(e) => setEngineLogData({...engineLogData, at: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Location"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                  <div className="flex flex-wrap gap-2">
                    {headerCategories.map(category => (
                      <button
                        key={category}
                        type="button"
                        onClick={() => toggleCategory(category)}
                        className={`px-3 py-1 rounded text-xs font-bold ${
                          engineLogData.categories.includes(category) 
                            ? categoryColors[category] || 'bg-gray-500 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tank Level Section */}
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-green-800">Tank Level</h3>
                  <button
                    type="button"
                    onClick={addTankLevel}
                    className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Tank
                  </button>
                </div>
                {engineLogData.tankLevels.map((tankLevel, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-6 gap-3 mb-3 p-3 bg-white rounded border">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-gray-700 mb-1">Tank</label>
                      <select
                        value={tankLevel.tank}
                        onChange={(e) => updateTankLevel(index, 'tank', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      >
                        <option value="">Select Tank</option>
                        {tankOptions.map(tank => (
                          <option key={tank} value={tank}>{tank}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Reading Time</label>
                      <input
                        type="text"
                        value={tankLevel.readingTime}
                        onChange={(e) => updateTankLevel(index, 'readingTime', keepOnlyDigits(e.target.value))}
                        onBlur={(e) => updateTankLevelOnBlur(index, 'readingTime', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="HHMM or HH:MM"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Sounding (cm)</label>
                      <input
                        type="number"
                        value={tankLevel.sounding}
                        onChange={(e) => updateTankLevel(index, 'sounding', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="cm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Volume (${tankLevel.unit})</label>
                      <input
                        type="number"
                        value={tankLevel.volume}
                        onChange={(e) => updateTankLevel(index, 'volume', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder={tankLevel.unit}
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => removeTankLevel(index)}
                        className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
                {engineLogData.tankLevels.length === 0 && (
                  <p className="text-gray-500 text-sm italic">No tank levels added yet.</p>
                )}
              </div>

              {/* Fluid Transfer Section */}
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-purple-800">Fluid Transfer</h3>
                  <button
                    type="button"
                    onClick={addFluidTransfer}
                    className="bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700 transition flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Transfer
                  </button>
                </div>
                {engineLogData.fluidTransfers.map((transfer, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-8 gap-3 mb-3 p-3 bg-white rounded border">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Fluid Type</label>
                      <select
                        value={transfer.fluidType}
                        onChange={(e) => updateFluidTransfer(index, 'fluidType', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        <option value="">Select...</option>
                        {fluidTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">From</label>
                      <input
                        type="text"
                        value={transfer.fromLocation}
                        onChange={(e) => updateFluidTransfer(index, 'fromLocation', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="From location"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">To</label>
                      <input
                        type="text"
                        value={transfer.toLocation}
                        onChange={(e) => updateFluidTransfer(index, 'toLocation', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="To location"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Start Hour</label>
                      <input
                        type="text"
                        value={transfer.startHour}
                        onChange={(e) => updateFluidTransfer(index, 'startHour', keepOnlyDigits(e.target.value))}
                        onBlur={(e) => updateFluidTransferOnBlur(index, 'startHour', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="HHMM or HH:MM"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Stop Hour</label>
                      <input
                        type="text"
                        value={transfer.stopHour}
                        onChange={(e) => updateFluidTransfer(index, 'stopHour', keepOnlyDigits(e.target.value))}
                        onBlur={(e) => updateFluidTransferOnBlur(index, 'stopHour', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="HHMM or HH:MM"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">QTY Transfered</label>
                      <input
                        type="number"
                        value={transfer.quantity}
                        onChange={(e) => updateFluidTransfer(index, 'quantity', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="Quantity"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Unit</label>
                      <select
                        value={transfer.unit || 'MT'}
                        onChange={(e) => updateFluidTransferUnit(index, e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        <option value="MT">MT</option>
                        <option value="LTRS">LTRS</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => removeFluidTransfer(index)}
                        className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
                {engineLogData.fluidTransfers.length === 0 && (
                  <p className="text-gray-500 text-sm italic">No fluid transfers recorded. This section is optional.</p>
                )}
              </div>

              {/* Operation Log Section */}
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-yellow-800">Operation Log</h3>
                  <button
                    type="button"
                    onClick={addOperationLog}
                    className="bg-yellow-600 text-white px-3 py-1 rounded text-sm hover:bg-yellow-700 transition flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Generator
                  </button>
                </div>
                {engineLogData.operationLogs.map((opLog, opIndex) => (
                  <div key={opIndex} className="mb-4 p-3 bg-white rounded border">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Generator</label>
                        <select
                          value={opLog.generator}
                          onChange={(e) => updateOperationLog(opIndex, 'generator', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                        >
                          <option value="">Select Generator</option>
                          {generatorOptions.map(gen => (
                            <option key={gen} value={gen}>{gen}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Multiple Periods */}
                    {(opLog.periods || []).map((period, pIndex) => (
                      <div key={pIndex} className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-2 p-2 bg-gray-50 rounded">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Running Hours</label>
                          <input
                            type="text"
                            value={period.runningHours}
                            onChange={(e) => updateOperationLogPeriod(opIndex, pIndex, 'runningHours', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                            placeholder="Hrs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Start Time</label>
                          <input
                            type="text"
                            value={period.startTime}
                            onChange={(e) => updateOperationLogPeriod(opIndex, pIndex, 'startTime', keepOnlyDigits(e.target.value))}
                            onBlur={(e) => updateOperationLogPeriodOnBlur(opIndex, pIndex, 'startTime', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                            placeholder="HHMM or HH:MM"
                          />
                        </div>
                        <div className="flex">
                          <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 mb-1">Stop Time</label>
                            <input
                              type="text"
                              value={period.stopTime}
                              onChange={(e) => updateOperationLogPeriod(opIndex, pIndex, 'stopTime', keepOnlyDigits(e.target.value))}
                              onBlur={(e) => updateOperationLogPeriodOnBlur(opIndex, pIndex, 'stopTime', e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                              placeholder="HHMM or HH:MM"
                            />
                          </div>
                          <div className="flex items-end ml-2">
                            <button
                              type="button"
                              onClick={() => removeOperationLogPeriod(opIndex, pIndex)}
                              className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    <div className="flex justify-end mt-2 space-x-2">
                      <button
                        type="button"
                        onClick={() => addOperationLogPeriod(opIndex)}
                        className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600 transition"
                      >
                        Add Period
                      </button>
                    </div>

                    {/* Single Temperature, Pressure, and Generator Readings */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 pt-4 border-t">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Temperature (°C)</label>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-xs text-gray-600">Water</label>
                            <input
                              type="number"
                              value={opLog.temperature.water}
                              onChange={(e) => updateOperationLogTemperature(opIndex, 'water', e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                              placeholder="Water"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600">Oil</label>
                            <input
                              type="number"
                              value={opLog.temperature.oil}
                              onChange={(e) => updateOperationLogTemperature(opIndex, 'oil', e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                              placeholder="Oil"
                            />
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Pressure (Bar)</label>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-xs text-gray-600">Water</label>
                            <input
                              type="number"
                              value={opLog.pressure.water}
                              onChange={(e) => updateOperationLogPressure(opIndex, 'water', e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                              placeholder="Water"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600">Oil</label>
                            <input
                              type="number"
                              value={opLog.pressure.oil}
                              onChange={(e) => updateOperationLogPressure(opIndex, 'oil', e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                              placeholder="Oil"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-600">Fuel</label>
                            <input
                              type="number"
                              value={opLog.pressure.fuel}
                              onChange={(e) => updateOperationLogPressure(opIndex, 'fuel', e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                              placeholder="Fuel"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3">
                      <label className="block text-xs font-medium text-gray-700 mb-1">Generator Readings</label>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-xs text-gray-600">Amperes</label>
                          <input
                            type="number"
                            value={opLog.generatorReadings.amperes}
                            onChange={(e) => updateOperationLogGeneratorReadings(opIndex, 'amperes', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                            placeholder="A"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600">KW</label>
                          <input
                            type="number"
                            value={opLog.generatorReadings.kw}
                            onChange={(e) => updateOperationLogGeneratorReadings(opIndex, 'kw', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                            placeholder="KW"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600">Volts</label>
                          <input
                            type="number"
                            value={opLog.generatorReadings.volts}
                            onChange={(e) => updateOperationLogGeneratorReadings(opIndex, 'volts', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                            placeholder="V"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end mt-2">
                      <button
                        type="button"
                        onClick={() => removeOperationLog(opIndex)}
                        className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition"
                      >
                        Remove Generator
                      </button>
                    </div>
                  </div>
                ))}
                {engineLogData.operationLogs.length === 0 && (
                  <p className="text-gray-500 text-sm italic">No operation logs added yet.</p>
                )}
              </div>

              {/* Maintenance Log Section */}
              <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-orange-800">Maintenance Log</h3>
                  <button
                    type="button"
                    onClick={addMaintenanceLog}
                    className="bg-orange-600 text-white px-3 py-1 rounded text-sm hover:bg-orange-700 transition flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Maintenance
                  </button>
                </div>
                {engineLogData.maintenanceLogs.map((maintLog, index) => (
                  <div key={index} className="mb-4 p-3 bg-white rounded border">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Generator</label>
                        <select
                          value={maintLog.generator}
                          onChange={(e) => updateMaintenanceLog(index, 'generator', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        >
                          <option value="">Select Generator</option>
                          {generatorOptions.map(gen => (
                            <option key={gen} value={gen}>{gen}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Running Hours at Maintenance</label>
                        <input
                          type="text"
                          value={maintLog.runningHours}
                          onChange={(e) => updateMaintenanceLog(index, 'runningHours', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                          placeholder="Hrs"
                        />
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="block text-xs font-medium text-gray-700 mb-2">Replaced</label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {replacedOptions.map(option => (
                          <label key={option} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={maintLog.replaced.includes(option)}
                              onChange={() => toggleMaintenanceReplaced(index, option)}
                              className="mr-2"
                            />
                            <span className="text-xs">{option}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Cleaned</label>
                        <textarea
                          value={maintLog.cleaned}
                          onChange={(e) => updateMaintenanceLog(index, 'cleaned', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent min-h-16"
                          placeholder="Cleaning details..."
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Remarks</label>
                        <textarea
                          value={maintLog.remarks}
                          onChange={(e) => updateMaintenanceLog(index, 'remarks', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent min-h-16"
                          placeholder="Additional remarks..."
                        />
                      </div>
                    </div>
                    <div className="flex justify-end mt-2">
                      <button
                        type="button"
                        onClick={() => removeMaintenanceLog(index)}
                        className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition"
                      >
                        Remove Maintenance
                      </button>
                    </div>
                  </div>
                ))}
                {engineLogData.maintenanceLogs.length === 0 && (
                  <p className="text-gray-500 text-sm italic">No maintenance logs added yet.</p>
                )}
              </div>

              {/* Daily Consumptions Section */}
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-red-800">Daily Consumptions</h3>
                  <button
                    type="button"
                    onClick={addDailyConsumption}
                    className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Consumption
                  </button>
                </div>
                {engineLogData.dailyConsumptions.map((consumption, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-6 gap-3 mb-3 p-3 bg-white rounded border">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
                      <select
                        value={consumption.type}
                        onChange={(e) => updateDailyConsumption(index, 'type', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      >
                        <option value="">Select Type</option>
                        {consumptionTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    {consumption.type === 'Oil' && (
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Oil Type</label>
                        <select
                          value={consumption.oilType}
                          onChange={(e) => updateDailyConsumption(index, 'oilType', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        >
                          <option value="">Select Oil</option>
                          {oilTypes.map(oil => (
                            <option key={oil} value={oil}>{oil}</option>
                          ))}
                        </select>
                      </div>
                    )}
                    {consumption.type === 'Chemicals' && (
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Chemical Type</label>
                        <input
                          type="text"
                          value={consumption.chemicalType}
                          onChange={(e) => updateDailyConsumption(index, 'chemicalType', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
                          placeholder="Chemical name"
                        />
                      </div>
                    )}
                    {consumption.type === 'Grease' && (
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Grease Type</label>
                        <input
                          type="text"
                          value={consumption.greaseType}
                          onChange={(e) => updateDailyConsumption(index, 'greaseType', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
                          placeholder="Grease name"
                        />
                      </div>
                    )}
                    {(consumption.type === 'Diesel' || consumption.type === 'Antifreeze' || 
                      (consumption.type === 'Oil' && consumption.oilType) || 
                      (consumption.type === 'Chemicals' && consumption.chemicalType) ||
                      (consumption.type === 'Grease' && consumption.greaseType)) && (
                      <>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-medium text-gray-700 mb-1">Quantity (${consumption.unit})</label>
                          <input
                            type="number"
                            value={consumption.quantity}
                            onChange={(e) => updateDailyConsumption(index, 'quantity', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
                            placeholder={`Enter quantity in ${consumption.unit}`}
                          />
                        </div>
                        <div className="flex items-end">
                          <button
                            type="button"
                            onClick={() => removeDailyConsumption(index)}
                            className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition"
                          >
                            Remove
                          </button>
                        </div>
                      </>
                    )}
                    {consumption.type && !consumption.quantity && (
                      <div className="md:col-span-3 flex items-end">
                        <button
                          type="button"
                          onClick={() => removeDailyConsumption(index)}
                          className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {engineLogData.dailyConsumptions.length === 0 && (
                  <p className="text-gray-500 text-sm italic">No daily consumptions added yet.</p>
                )}
              </div>

              {/* Notes & Remarks Section */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Notes & Remarks</h3>
                <textarea
                  value={engineLogData.notes}
                  onChange={(e) => setEngineLogData({...engineLogData, notes: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-gray-500 focus:border-transparent min-h-32"
                  placeholder="Enter notes and remarks about today's activities..."
                />
              </div>

              {/* Author Section */}
              <div className="bg-gray-100 p-4 rounded-lg">
                <h3 className="text-lg font-bold text-gray-800 mb-2">Author</h3>
                <div className="flex items-center mb-2">
                  <input
                    type="checkbox"
                    id="useLoggedInUser"
                    checked={useLoggedInUser}
                    onChange={(e) => setUseLoggedInUser(e.target.checked)}
                    className="mr-2"
                  />
                  <label htmlFor="useLoggedInUser" className="text-sm text-gray-700">
                    Use logged-in user: <span className="font-medium">{currentUser?.name}</span>
                  </label>
                </div>
                {!useLoggedInUser && (
                  <input
                    type="text"
                    value={manualAuthor}
                    onChange={(e) => setManualAuthor(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-gray-500 focus:border-transparent"
                    placeholder="Enter author name manually"
                  />
                )}
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-medium flex-1"
                >
                  Save Engine Log Entry
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentView('logbooks')}
                  className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 transition font-medium flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {currentView === 'dashboard' && renderDashboard()}
      {currentView === 'category' && renderCategoryView()}
      {currentView === 'equipment' && renderEquipmentView()}
      {currentView === 'logbooks' && renderLogBooksView()}
      {currentView === 'logbook-view' && renderLogBookView()}
      {currentView === 'logbook-add' && renderLogBookAdd()}
      {currentView === 'logbook-detail' && renderLogBookDetail()}
    </div>
  );
}