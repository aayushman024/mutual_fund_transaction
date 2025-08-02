import localforage from 'localforage';

const CACHE_PREFIX = 'KYC_';
const CACHE_EXPIRY_TIME = 8 * 60 * 60 * 1000; // 8 hours
const MAX_CACHE_SIZE = 20;

localforage.config({
  name: 'OP Dashboard',
  storeName: 'kycStatusCache',
});

// Helper to get current cache order
const getCacheOrder = async () => {
  const cacheOrder = await localforage.getItem('cacheOrder');
  return cacheOrder || [];
};

// Helper to update cache order
const updateCacheOrder = async (order) => {
  await localforage.setItem('cacheOrder', order);
};

// 🔍 Check if value is cached and still valid
export const getCachedKycStatus = async (pan) => {
  const cacheKey = `${CACHE_PREFIX}${pan}`;
  const cached = await localforage.getItem(cacheKey);
  const now = Date.now();

  if (cached && (now - cached.timestamp <= CACHE_EXPIRY_TIME)) {
    console.log(`[CACHE HIT] ${pan}:`, cached.status);
    return cached.status;
  }

  console.log(`[CACHE MISS] ${pan}`);
  return null;
};

// 💾 Save a new KYC status to cache (FIFO logic)
export const storeKycStatusInCache = async (pan, status) => {
  const cacheKey = `${CACHE_PREFIX}${pan}`;
  const timestamp = Date.now();
  const item = { status, timestamp };

  let order = await getCacheOrder();

  if (!order.includes(cacheKey)) {
    if (order.length >= MAX_CACHE_SIZE) {
      const oldest = order.shift();
      console.log(`[CACHE EVICT] ${oldest}`);
      await localforage.removeItem(oldest);
    }
    order.push(cacheKey);
  }

  await localforage.setItem(cacheKey, item);
  await updateCacheOrder(order);

  console.log(`[CACHE SET] ${pan}:`, status);
};
