import { Grid } from './Grid.js';

export function applyDecay(hand, upgrades) {
  if (hand.length === 0) return { decayedCards: [] };

  let decayRate = 0.05;
  if (upgrades.warehouse) {
    decayRate = Math.max(0.02, 0.05 - (upgrades.warehouse * 0.015));
  }

  const decayedCards = [];
  const newHand = [];

  for (const card of hand) {
    if (Math.random() < decayRate) {
      decayedCards.push(card);
    } else {
      newHand.push(card);
    }
  }

  return { decayedCards, newHand };
}

export function checkDisaster(grid, upgrades, stats) {
  if (upgrades.disasterInsurance > 0) {
    return { disasterOccurred: false, destroyedCell: null };
  }

  if (Math.random() < 0.20) {
    const allCells = grid.getAllCells();
    if (allCells.length > 0) {
      const randomIndex = Math.floor(Math.random() * allCells.length);
      const cellToDestroy = allCells[randomIndex];

      grid.removeCell(cellToDestroy.gridX, cellToDestroy.gridY);

      stats.totalDisasters = (stats.totalDisasters || 0) + 1;

      return {
        disasterOccurred: true,
        destroyedCell: cellToDestroy,
        message: `¡Desastre! Una zona ${cellToDestroy.type} ha sido destruida`
      };
    }
  }

  return { disasterOccurred: false, destroyedCell: null };
}

export function applyCorruption(grid, upgrades, stats) {
  let corruptionChance = 0.02 + (grid.getAllCells().length * 0.00005);

  if (upgrades.antiCorruption > 0) {
    corruptionChance *= 0.5;
  }

  const cells = grid.getAllCells();
  const corruptedCells = [];

  for (const cell of cells) {
    if (cell.isCorrupted) continue;
    if (cell.type === 'empty') continue;

    if (Math.random() < corruptionChance) {
      cell.isCorrupted = true;
      corruptedCells.push(cell);
      stats.totalCorruptions = (stats.totalCorruptions || 0) + 1;
    }
  }

  return {
    corruptedCells,
    message: corruptedCells.length > 0
      ? `¡Corrupción! ${corruptedCells.length} zona(s) reducida(s) al 50%`
      : null
  };
}

export function repairCell(grid, cellX, cellY) {
  const cell = grid.get(cellX, cellY);
  if (cell) {
    cell.isCorrupted = false;
    return true;
  }
  return false;
}

export function canRepair(upgrades) {
  return upgrades.repairDept > 0;
}

export function useRepair(upgrades) {
  if (upgrades.repairDept > 0) {
    upgrades.repairDept--;
    return true;
  }
  return false;
}