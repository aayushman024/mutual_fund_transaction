import localforage from 'localforage';

const CACHE_PREFIX = 'KYC_';
const CACHE_EXPIRY_TIME = 8 * 60 * 60 * 1000; // 8 hours
const MAX_CACHE_SIZE = 100;

localforage.config({
  name: 'OP Dashboard', // single shared DB for both (Details, UccKycTable) pages
  storeName: 'kycStatusCache',
});

const getCacheOrder = async () =>
  (await localforage.getItem('cacheOrder')) || [];
const updateCacheOrder = async (order) =>
  localforage.setItem('cacheOrder', order);

// 🔍 Check if value is cached and still valid
export const getCachedKycStatus = async (pan) => {
  const cacheKey = `${CACHE_PREFIX}${pan}`;
  const cached = await localforage.getItem(cacheKey);
  const now = Date.now();

  if (cached && (now - cached.timestamp <= CACHE_EXPIRY_TIME)) {
    // Support old and new shapes:
    // { value, timestamp } OR { status, timestamp } OR raw object
    return cached.value ?? cached.status ?? cached;
  }
  return null;
};

// 💾 Save a new KYC status to cache (FIFO logic)
export const storeKycStatusInCache = async (pan, value) => {
  const cacheKey = `${CACHE_PREFIX}${pan}`;
  const timestamp = Date.now();

  let order = await getCacheOrder();
  order = order.filter((k) => k !== cacheKey);

  if (order.length >= MAX_CACHE_SIZE) {
    const oldest = order.shift();
    await localforage.removeItem(oldest);
  }
  order.push(cacheKey);

  await localforage.setItem(cacheKey, { value, timestamp });
  await updateCacheOrder(order);
};
