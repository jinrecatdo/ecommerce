const ORDER_TIMESTAMPS_KEY = 'bluemarket_order_timestamps';

interface SavedOrderTimestamps {
  completedAt?: string;
  cancelledAt?: string;
}

function readAll(): Record<string, SavedOrderTimestamps> {
  try {
    const raw = localStorage.getItem(ORDER_TIMESTAMPS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, SavedOrderTimestamps>) : {};
  } catch {
    return {};
  }
}

export function saveOrderActionTimestamp(
  orderId: number,
  type: 'completedAt' | 'cancelledAt',
  isoTime = new Date().toISOString()
): void {
  try {
    const map = readAll();
    const key = String(orderId);
    map[key] = {
      ...map[key],
      [type]: isoTime,
    };
    localStorage.setItem(ORDER_TIMESTAMPS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedOrderTimestamps(
  orderId: number
): SavedOrderTimestamps | undefined {
  return readAll()[String(orderId)];
}
