import { ZONE_TYPES } from './Terrain.js';

export function calculateDemand(grid, citizens, employed, unemployed, happiness, pollution, upgrades) {
  const totalCapacity = grid.getTotalResidentialCapacity();
  const totalJobs = grid.getTotalJobs();

  let residential = 0;
  let commerce = 0;
  let industry = 0;

  if (totalCapacity > 0) {
    const fillRate = citizens / totalCapacity;
    if (fillRate < 0.5) {
      residential += 15 + Math.random() * 5;
    } else if (fillRate > 0.9) {
      residential -= 20;
    }

    if (citizens > 0) {
      const employmentRate = employed / citizens;
      if (employmentRate > 0.7) {
        residential += 10;
      } else if (employmentRate < 0.3) {
        residential -= 5;
      }
    }

    residential += Math.min(happiness * 0.5, 15);
    residential -= Math.min(pollution * 0.5, 15);

    if (upgrades.taxRate) {
      residential -= upgrades.taxRate * 2;
    }
  } else if (totalCapacity === 0 && citizens === 0) {
    residential = 20;
  }

  if (totalJobs.commerce > 0) {
    const commerceFillRate = employed / totalJobs.commerce;
    if (commerceFillRate < 0.5) {
      commerce += 20;
    } else if (commerceFillRate > 0.9) {
      commerce -= 15;
    }
    commerce += Math.min(citizens * 0.02, 10);
    commerce += Math.min(happiness * 0.3, 10);
  } else if (totalJobs.commerce === 0) {
    commerce += 10;
  }

  if (totalJobs.industry > 0) {
    const industryWorkers = Math.max(0, employed - Math.min(employed, totalJobs.commerce));
    const industryFillRate = industryWorkers / totalJobs.industry;
    if (industryFillRate < 0.5) {
      industry += 20;
    } else if (industryFillRate > 0.9) {
      industry -= 15;
    }
    industry += Math.min(citizens * 0.02, 10);
    industry -= Math.min(pollution * 0.3, 10);
  } else if (totalJobs.industry === 0) {
    industry += 10;
  }

  residential = Math.max(-100, Math.min(100, residential));
  commerce = Math.max(-100, Math.min(100, commerce));
  industry = Math.max(-100, Math.min(100, industry));

  return { residential, commerce, industry };
}

export function calculateIncome(grid, upgrades, prestigeMultiplier, citizens, employed, demand, eventScheduler = null, collectionBonuses = null) {
  const allCells = grid.getAllCells();

  let totalIncome = 0;
  let totalHappiness = 0;
  let totalPollution = 0;
  let totalPopulation = 0;

  let incomeMultiplier = 1.0;
  let happinessMultiplier = 1.0;

  if (eventScheduler) {
    const eventIncomeMult = eventScheduler.getActiveEffect('incomeMultiplier');
    if (eventIncomeMult) incomeMultiplier *= eventIncomeMult;

    const eventHappinessMult = eventScheduler.getActiveEffect('happinessMultiplier');
    if (eventHappinessMult) happinessMultiplier *= eventHappinessMult;
  }

  let collectionHappinessBonus = 0;
  let collectionPopulationBonus = 0;
  let collectionPollutionReduction = 0;

  const zoneSpecificBonusMult = {
    residential: 1.0,
    commerce: 1.0,
    industry: 1.0,
    park: 1.0
  };

  if (collectionBonuses) {
    for (const bonus of collectionBonuses) {
      if (bonus.type === 'income' && !bonus.zoneType) {
        incomeMultiplier *= (1 + bonus.value);
      } else if (bonus.type === 'all') {
        incomeMultiplier *= (1 + bonus.value);
      } else if (bonus.type === 'happiness') {
        collectionHappinessBonus += bonus.value;
      } else if (bonus.type === 'population_growth') {
        collectionPopulationBonus += bonus.value;
      } else if (bonus.type === 'pollution_reduction') {
        collectionPollutionReduction += bonus.value;
      } else if (bonus.type === 'income' && bonus.zoneType) {
        zoneSpecificBonusMult[bonus.zoneType] *= (1 + bonus.value);
      }
    }
  }

  const taxMultiplier = 1 + (upgrades.taxRate || 0) * 0.20;
  const adjacencyMultiplier = 1 + ((upgrades.adjacencyBonus || 0) * 0.15);

  const workersAvailable = employed;
  let workersAssigned = 0;

  const commerceCells = allCells.filter(c => c.type === 'commerce');
  const industryCells = allCells.filter(c => c.type === 'industry');
  const residentialCells = allCells.filter(c => c.type === 'residential');
  const parkCells = allCells.filter(c => c.type === 'park');

  // --- Fase A: Motor de Adyacencias (Contaminación Local) ---
  const localPollution = new Map();
  const parkProtection = new Map();

  for (const cell of parkCells) {
    const protectedCells = grid.getCellsInRadius(cell.gridX, cell.gridY, 1);
    for (const pCell of protectedCells) {
      parkProtection.set(`${pCell.gridX},${pCell.gridY}`, true);
    }
  }

  for (const cell of industryCells) {
    const pollutionAmount = (ZONE_TYPES.industry.pollution || 5);
    const r2Cells = grid.getCellsInRadius(cell.gridX, cell.gridY, 2);
    for (const rCell of r2Cells) {
      const key = `${rCell.gridX},${rCell.gridY}`;
      if (parkProtection.has(key)) continue; // Oasis Verde: parques anulan contaminación en radio 1

      const distance = Math.abs(rCell.gridX - cell.gridX) + Math.abs(rCell.gridY - cell.gridY);
      const intensity = distance <= 1 ? pollutionAmount : pollutionAmount * 0.5;
      localPollution.set(key, (localPollution.get(key) || 0) + intensity);
    }
  }

  // --- Fase B: Lógica de Dependencias ---
  // Comercio requiere clientes (3 ciudadanos por celda comercial)
  const customersNeeded = commerceCells.length * 3;
  const customerFulfillment = customersNeeded > 0 ? Math.min(1.0, citizens / customersNeeded) : 1.0;
  // Industria requiere trabajadores (ya manejado por el sistema de empleos)
  
  const commerceJobsNeeded = commerceCells.reduce((sum, c) => sum + (c.jobs || 4), 0);
  const industryJobsNeeded = industryCells.reduce((sum, c) => sum + (c.jobs || 4), 0);
  const totalJobsNeeded = commerceJobsNeeded + industryJobsNeeded;

  const commerceWorkers = totalJobsNeeded > 0
    ? Math.min(Math.floor(workersAvailable * (commerceJobsNeeded / totalJobsNeeded)), commerceJobsNeeded)
    : 0;
  const industryWorkers = Math.min(workersAvailable - commerceWorkers, industryJobsNeeded);

  let commerceWorkersAssigned = 0;
  let industryWorkersAssigned = 0;

  const zoneEarnings = { residential: 0, commerce: 0, industry: 0 };

  for (const cell of commerceCells) {
    const cellJobs = cell.jobs || 4;
    const workersForCell = Math.min(cellJobs, commerceWorkers - commerceWorkersAssigned);
    commerceWorkersAssigned += workersForCell;
    cell.workers = workersForCell;
  }

  for (const cell of industryCells) {
    const cellJobs = cell.jobs || 4;
    const workersForCell = Math.min(cellJobs, industryWorkers - industryWorkersAssigned);
    industryWorkersAssigned += workersForCell;
    cell.workers = workersForCell;
  }

  for (const cell of residentialCells) {
    const capacity = cell.capacity || 10;
    const fillRate = grid.getTotalResidentialCapacity() > 0 ? citizens / grid.getTotalResidentialCapacity() : 0;
    cell.citizens = Math.floor(capacity * fillRate);
    totalPopulation += cell.citizens;
  }

  for (const cell of allCells) {
    if (cell.type === 'empty') continue;

    const zoneInfo = ZONE_TYPES[cell.type];
    if (!zoneInfo) continue;

    const key = `${cell.gridX},${cell.gridY}`;
    const cellPollution = localPollution.get(key) || 0;
    cell.localPollution = cellPollution; // Guardamos para la UI
    cell.isProtectedByPark = parkProtection.has(key);

    const bonusMult = cell.isBonus ? 2 : 1;
    const corruptionMult = cell.isCorrupted ? 0.5 : 1.0;
    const variantMult = 1 + (cell.variantBonus || 0);

    // Efecto Vecindario: Bonus por zonas adyacentes del mismo tipo (+10% c/u, max +50%)
    const connectedCount = grid.countConnectedSameType(cell) - 1; // Subtract self
    const adjacencyBonus = Math.min(Math.max(0, connectedCount) * 0.1, 0.5);

    cell.bonusMult = bonusMult;
    cell.corruptionMult = corruptionMult;
    cell.variantMult = variantMult;
    cell.connectedCount = connectedCount;
    cell.adjacencyBonus = adjacencyBonus;
    cell.adjacencyMultiplier = adjacencyMultiplier;

    let cellIncome = 0;
    if (cell.type === 'commerce' || cell.type === 'industry') {
      const occupancyRate = cell.jobs > 0 ? cell.workers / cell.jobs : 0;
      const demandMult = cell.type === 'commerce'
        ? 1 + (demand.commerce / 100) * 0.3
        : 1 + (demand.industry / 100) * 0.3;
      const demandMultClamped = Math.max(0.7, Math.min(1.3, demandMult));

      // Aplicar dependencia de clientes al comercio (Si falta, hasta -50%)
      const customerMult = cell.type === 'commerce' ? (0.5 + 0.5 * customerFulfillment) : 1.0;

      cellIncome = (zoneInfo.taxContribution || 0) * bonusMult * corruptionMult * variantMult * occupancyRate * demandMultClamped * customerMult;
      cellIncome *= (1 + adjacencyBonus * adjacencyMultiplier) * zoneSpecificBonusMult[cell.type];
      
      cell.occupancyRate = occupancyRate;
      cell.demandMult = demandMultClamped;
      cell.customerMult = customerMult;
      cell.netIncome = cellIncome;

      // Zonas de amortiguación: Comercio no sufre contaminación local en income.
      // Industria contamina pero no le afecta su propia contaminación a su ingreso.

      if (cellIncome > 0) {
        zoneEarnings[cell.type] = (zoneEarnings[cell.type] || 0) + cellIncome;
      }
    } else if (cell.type === 'residential') {
      const demandMult = 1 + (demand.residential / 100) * 0.3;
      const demandMultClamped = Math.max(0.7, Math.min(1.3, demandMult));
      
      // La contaminación reduce directamente los ingresos de la zona residencial
      const pollutionPenalty = Math.max(0, 1 - (cellPollution * 0.05)); // -5% por cada punto de contaminación
      
      cellIncome = (zoneInfo.taxContribution || 0) * bonusMult * corruptionMult * variantMult * demandMultClamped * zoneSpecificBonusMult.residential;
      cellIncome *= (1 + adjacencyBonus * adjacencyMultiplier);
      cellIncome *= pollutionPenalty;

      cell.demandMult = demandMultClamped;
      cell.pollutionPenalty = pollutionPenalty;
      cell.netIncome = cellIncome;

      totalPopulation += cell.citizens || 0;
      
      if (cellIncome > 0) {
        zoneEarnings.residential = (zoneEarnings.residential || 0) + cellIncome;
      }
    }

    totalIncome += cellIncome;

    if (cell.type === 'park') {
      // Parques pierden felicidad si están contaminados (aunque se protegen a sí mismos, si la contaminación es muy alta o es un radio mayor podrían afectarse, pero con el Oasis Verde asumen 0 contaminación directa, veamos si hay residual)
      const pollutionPenalty = Math.max(0, 1 - (cellPollution * 0.05));
      const parkHappiness = (zoneInfo.happinessContribution || 0) * happinessMultiplier * (1 + collectionHappinessBonus) * pollutionPenalty;
      totalHappiness += parkHappiness;
      cell.localHappiness = parkHappiness; // Para UI
      cell.pollutionPenalty = pollutionPenalty;
      cell.netIncome = 0;
    }

    if (cell.type === 'industry') {
      totalPollution += (zoneInfo.pollution || 0) * (1 - collectionPollutionReduction);
    }
  }

  totalIncome *= taxMultiplier * prestigeMultiplier * incomeMultiplier;

  return {
    income: Math.floor(totalIncome * 100) / 100,
    population: totalPopulation,
    happiness: totalHappiness,
    pollution: totalPollution,
    employed: commerceWorkersAssigned + industryWorkersAssigned,
    zoneEarnings
  };
}

export function calculateImmigration(grid, upgrades, prestigeMultiplier, citizens, happiness, pollution, employed, unemployed, populationMultiplier = 1.0) {
  const totalCapacity = grid.getTotalResidentialCapacity();

  if (totalCapacity === 0) return 0;

  const availableCapacity = totalCapacity - citizens;
  if (availableCapacity <= 0) return 0;

  let immigration = availableCapacity * 0.15;

  if (immigration === 0 && availableCapacity > 0) {
    immigration = 1;
  }

  immigration *= 1 + (happiness * 0.02);
  immigration *= 1 - Math.min(pollution * 0.03, 0.5);

  if (citizens > 0) {
    immigration *= 0.5 + (employed / citizens) * 0.5;
    immigration *= 1 - Math.min((unemployed / citizens) * 0.5, 0.5);
  }

  if (upgrades.popGrowth) {
    immigration *= 1 + (upgrades.popGrowth * 0.25);
  }

  immigration *= prestigeMultiplier;
  immigration *= populationMultiplier;

  return Math.max(0, Math.floor(immigration));
}

export function calculatePrestigeMultiplier(stats, prestige) {
  const moneyScore = Math.log10((stats.totalMoneyEarned || 0) + 1);
  const cardsScore = Math.sqrt(stats.totalCardsPlaced || 0);

  const rawMultiplier = (moneyScore * 0.6 + cardsScore * 0.4) * 0.1;
  return 1 + rawMultiplier;
}