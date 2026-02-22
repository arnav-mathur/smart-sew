const STORAGE_KEYS = {
  ORDERS: 'smartsew_orders',
  INVENTORY: 'smartsew_inventory',
  COSTING_HISTORY: 'smartsew_costing',
};

export function getOrders() {
  const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
  return data ? JSON.parse(data) : [];
}

export function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

export function getInventory() {
  const data = localStorage.getItem(STORAGE_KEYS.INVENTORY);
  return data ? JSON.parse(data) : [];
}

export function saveInventory(inventory) {
  localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
}

export function getCostingHistory() {
  const data = localStorage.getItem(STORAGE_KEYS.COSTING_HISTORY);
  return data ? JSON.parse(data) : [];
}

export function saveCostingHistory(history) {
  localStorage.setItem(STORAGE_KEYS.COSTING_HISTORY, JSON.stringify(history));
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export const FABRIC_TYPES = [
  'Cotton',
  'Polyester',
  'Silk',
  'Linen',
  'Denim',
  'Jersey',
  'Fleece',
  'Twill',
  'Satin',
  'Chiffon',
  'Wool',
  'Nylon',
  'Rayon',
  'Spandex',
  'Velvet',
  'Corduroy',
  'Organza',
  'Muslin',
  'Canvas',
  'Other',
];

export const ORDER_STAGES = [
  'Fabric Inspection',
  'Cutting',
  'Value Addition',
  'Sewing',
  'Packing',
  'QC',
  'Shipped',
];

export function getNextStage(currentStage, hasValueAddition) {
  const idx = ORDER_STAGES.indexOf(currentStage);
  if (idx === -1 || idx >= ORDER_STAGES.length - 1) return null;
  let next = ORDER_STAGES[idx + 1];
  if (next === 'Value Addition' && !hasValueAddition) {
    next = 'Sewing';
  }
  return next;
}

export const TIMING_OPTIONS = ['On Time', 'Early', 'Late'];
