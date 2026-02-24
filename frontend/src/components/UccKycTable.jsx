import { useEffect, useState } from "react";
import { BsInfoCircleFill } from "react-icons/bs";
import { FaUserCircle } from "react-icons/fa";
import localforage from "localforage";
import { holdingMap, taxStatusMap } from '../utils/map';
import clsx from "clsx";
import { getCachedKycStatus, storeKycStatusInCache } from "../utils/kycCache";

const backendUrl = import.meta.env.VITE_API_URL;

/* ==== CACHE CONFIG (UNCHANGED) ==== */
// const CACHE_PREFIX = "KYC_";
// const CACHE_EXPIRY_TIME = 3600 * 1000; // 1hr(in ms)
// const MAX_CACHE_SIZE = 100;

// localforage.config({
//   name: "MF Research",
//   storeName: "kycStatusCache",
// });

// const getCacheOrder = async () =>
//   (await localforage.getItem("cacheOrder")) || [];

// const updateCacheOrder = async (order) =>
//   localforage.setItem("cacheOrder", order);

/* ===== HELPERS (LOGIC) ===== */

const determineBseStatus = (item) => {
  const hasNominee = item.Nomination_Flag === "Y";
  const panValid = item.Primary_Holder_PAN_Aadhaar_Status === "VALID";
  const isAadhaarValid = item.Aadhaar_Updated === "Y";
  const bankValid = ["Bank1_Status", "Bank2_Status", "Bank3_Status", "Bank4_Status", "Bank5_Status",]
    .some((k) => item[k] === "VALID");

  return hasNominee && panValid && bankValid ? "Active" : "Inactive";
};

const fetchKycStatusApi = async (pan) => {
  try {
    const res = await fetch(`${backendUrl}/api/data/kycstatuscheck`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        Pan: pan,
        detailCheck: "N",
        detailedOutput: "N",
      }),
    });
    return res.ok ? res.json() : null;
  } catch {
    return null;
  }
};

// NEW ONE LOGIC FOR KYC IN CACHE

const getKycStatus = async (pan) => {
  const cached = await getCachedKycStatus(pan);
  if (cached) return cached;

  const status = await fetchKycStatusApi(pan);
  if (!status) return null;

  await storeKycStatusInCache(pan, status);
  return status;
};


// OLD ONE LOGIC FOR KYC IN CACHE

// const getKycStatus = async (pan) => {
//   const cacheKey = `${CACHE_PREFIX}${pan}`;

//   // Check if the KYC status is already in the cache
//   const cached = await localforage.getItem(cacheKey);
//   const now = Date.now();

//   if (cached && now - cached.timestamp < CACHE_EXPIRY_TIME) {
//     return cached;
//   }

//   // If not in cache or cache expired, make the API call
//   const status = await fetchKycStatusApi(pan);
//   if (!status) return null;

//   status.timestamp = now;
//   // Get the current cache order
//   let order = await getCacheOrder();

//   // remove existing key if present
//   order = order.filter(k => k !== cacheKey);

//   // If the cache size limit is reached, remove the oldest item
//   if (order.length >= MAX_CACHE_SIZE) {
//     await localforage.removeItem(order.shift());
//   }

//   // Add the new item to the cache and update the order
//   order.push(cacheKey);
//   await localforage.setItem(cacheKey, status);
//   await updateCacheOrder(order);

//   return status;
// };

/* === MAIN COMPONENT === */

const UccKycCards = ({ pan, uccList, selectedUccId, onSelect }) => {
  const [kycMap, setKycMap] = useState({});

  /* Fetch KYC with cache */
  useEffect(() => {
    let active = true;

    const load = async () => {
      const map = {};
      for (const ucc of uccList) {
        if (ucc.Primary_Holder_PAN)
          map[ucc.Primary_Holder_PAN] = await getKycStatus(ucc.Primary_Holder_PAN);
        if (ucc.Second_Holder_PAN)
          map[ucc.Second_Holder_PAN] = await getKycStatus(ucc.Second_Holder_PAN);
        if (ucc.Third_Holder_PAN)
          map[ucc.Third_Holder_PAN] = await getKycStatus(ucc.Third_Holder_PAN);
      }
      if (active) setKycMap(map);
    };

    if (uccList.length) load();

    return () => {
      active = false;
    };
  }, [uccList]);


  return (
    <div className="flex flex-col gap-3">
      {uccList?.length > 0 ? (
        <>
          <p className="text-base font-medium px-1">UCC</p>

          {/* <div className="rounded-xl border bg-white overflow-x-hidden overflow-y-visible"> */}
          <div className="rounded-xl border bg-white relative overflow-visible">
            <table className="w-full table-fixed text-[13px]">
              <thead className="bg-[#F3F8FF] text-center">
                <tr className="border-b-2 border-dashed border-blue-400">
                  <th className="px-2 py-3 w-[5%]">Action</th>
                  <th className="px-2 py-3 w-[9%]">UCC</th>
                  <th className="px-2 py-3 text-start w-[16%]">Client Name</th>
                  <th className="px-2 py-3 w-[13%]">Joint 1</th>
                  <th className="px-2 py-3 w-[13%]">Joint 2</th>
                  <th className="px-1 py-3 w-[8%]">Tax/Holding</th>
                  <th className="px-2 py-3 w-[8%]">BSE Status</th>
                  <th className="px-2 py-3 w-[11%]">Bank Detail</th>
                  <th className="px-1 py-3 w-[6%]">Nominee</th>
                  <th className="px-2 py-3 w-[11%]">KYC</th>
                </tr>
              </thead>

              <tbody className="text-center">
                {uccList.map((ucc, rowIdx) => {
                  const isSelected = selectedUccId === ucc._id;
                  const bseStatus = determineBseStatus(ucc);

                  const statusRank = {
                    "KYC Validated": 3,
                    "KYC Registered": 2,
                    "KYC Rejected": 1,
                  };

                  const primaryKyc = kycMap[ucc.Primary_Holder_PAN];
                  const joint1Kyc = kycMap[ucc.Second_Holder_PAN];
                  const joint2Kyc = kycMap[ucc.Third_Holder_PAN];

                  const statuses = [primaryKyc, joint1Kyc, joint2Kyc]
                    .filter(Boolean)
                    .map(s => statusRank[s.Status]);

                  const overallRank = statuses.length ? Math.min(...statuses) : null;
                  const overallKyc = Object.keys(statusRank).find(k => statusRank[k] === overallRank);

                  const badge =
                    !overallKyc
                      ? { text: "Checking KYC…", cls: "bg-gray-300 text-gray-700 animate-pulse" }
                      : overallKyc === "KYC Validated"
                        ? { text: "Validated", cls: "bg-green-500 text-white" }
                        : overallKyc === "KYC Registered"
                          ? { text: "Registered", cls: "bg-yellow-500 text-white" }
                          : { text: "Rejected", cls: "bg-red-500 text-white" };

                  const taxShort = taxStatusMap.get(ucc.Tax_Status) || ucc.Tax_Status || "---";
                  const holdShort = holdingMap.get(ucc.Holding_Nature) || ucc.Holding_Nature || "---";

                  const banks = [];
                  for (let i = 1; i <= 5; i++) {
                    const bankName = getStr(ucc[`Bank_Name_${i}`]);
                    const accNo = getStr(ucc[`Account_No_${i}`]);
                    if (bankName && accNo) {
                      banks.push({
                        idx: i,
                        bank: bankName.split(" ")[0],
                        acc: accNo.slice(-4),
                      });
                    }
                  }

                  return (
                    <tr
                      key={ucc._id}
                      onClick={() => onSelect(ucc)}
                      className={clsx("border-b cursor-pointer hover:bg-blue-50",
                        rowIdx % 2 === 1 && "bg-slate-50",
                        isSelected && "bg-blue-50"
                      )}
                    >
                      {/* Action */}
                      <td className="px-3 py-2 align-middle text-center">
                        <label className={clsx(
                          "inline-flex w-full max-w-full box-border items-center justify-center border rounded-md px-2 py-1",
                          isSelected ? "border-blue-400 bg-blue-50" : "border-blue-400 bg-white"
                        )} >
                          <input
                            type="radio"
                            name="ucc"
                            checked={isSelected}
                            onChange={() => onSelect(ucc)}
                            className="h-4 w-4 accent-light-blue"
                          />
                        </label>
                      </td>

                      {/* UCC */}
                      <td className="px-2 py-3" title={ucc._id}> {ucc._id} </td>

                      {/* Client Name */}
                      <td className="px-2 py-3 align-middle text-left">
                        <div className="flex items-center justify-start gap-2 min-w-0 w-full">
                          <FaUserCircle className="shrink-0 w-5 h-5 text-blue-500 mt-[2px]" />
                          <span className="min-w-0 flex-1 font-medium text-black whitespace-normal break-words">
                            {ucc.Primary_Holder_First_Name || "---"}
                          </span>
                        </div>
                      </td>

                      {/* Joint 1 */}
                      <td className="px-2 py-3 align-middle">
                        <div className="relative group flex items-start justify-center min-w-0 w-full">
                          <span className="min-w-0 flex-1 whitespace-normal break-words text-black">
                            {ucc.Second_Holder_First_Name || "---"}
                          </span>
                          <InfoIcon show={!!ucc.Second_Holder_First_Name} />
                          <HoverBox>
                            {ucc.Second_Holder_PAN ? (
                              <>
                                <p><span className="text-gray-500">PAN:</span> <span className="text-black">{ucc.Second_Holder_PAN}</span></p>
                                <p><span className="text-gray-500">KYC:</span> <span className="text-black">{joint1Kyc ? joint1Kyc.Status.replace("KYC ", "") : "Checking…"}</span></p>
                              </>
                            ) :
                              ucc.Second_Holder_First_Name ?
                                <>
                                  <p><span className="text-gray-500">PAN : N/A</span></p>
                                  <p><span className="text-gray-500">KYC : N/A</span></p>
                                </>
                                : <p><span className="text-gray-500">Not Avaialble</span></p>
                            }
                          </HoverBox>
                        </div>
                      </td>

                      {/* Joint 2 */}
                      <td className="px-2 py-3 align-middle">
                        <div className="relative group flex items-start justify-center gap-1 min-w-0 w-full">
                          <span className="min-w-0 flex-1 whitespace-normal break-words text-black">
                            {ucc.Third_Holder_First_Name || "---"}
                          </span>

                          <InfoIcon show={!!ucc.Third_Holder_First_Name} />

                          <HoverBox>
                            {ucc.Third_Holder_PAN ? (
                              <>
                                <p><span className="text-gray-500">PAN:</span> <span className="text-black">{ucc.Third_Holder_PAN}</span></p>
                                <p><span className="text-gray-500">KYC:</span> <span className="text-black">{joint2Kyc ? joint2Kyc.Status.replace("KYC ", "") : "Checking…"}</span></p>
                              </>
                            ) :
                              ucc.Third_Holder_First_Name ?
                                <>
                                  <p><span className="text-gray-500">PAN : N/A</span></p>
                                  <p><span className="text-gray-500">KYC : N/A</span></p>
                                </>
                                : <p><span className="text-gray-500">Not Avaialble</span></p>
                            }
                          </HoverBox>
                        </div>
                      </td>

                      {/* Tax / Holding */}
                      <td className="px-1 py-3 align-middle">
                        <div className="relative group w-full">
                          <span className="whitespace-normal">
                            {taxShort} / {holdShort}
                          </span>
                          <HoverBox>
                            <p><span className="text-gray-600">Tax :</span> <span className="text-black">{ucc.Tax_Status || "---"}</span></p>
                            <p><span className="text-gray-600">Holding :</span> <span className="text-black">{ucc.Holding_Nature || "---"}</span></p>
                          </HoverBox>
                        </div>
                      </td>

                      {/* BSE Status */}
                      <td className="px-1 py-3 align-middle">
                        <div className="relative group flex items-center justify-center gap-1 min-w-0 w-full">
                          <span className={clsx("min-w-0 whitespace-normal break-words font-medium",
                            bseStatus === "Active" ? "text-green-600" : "text-red-500"
                          )} >
                            {bseStatus}
                          </span>

                          <InfoIcon />
                          <HoverBox>
                            <p><span className="text-gray-500">Nominee:</span> <span className="text-black">{ucc.Nomination_Flag === "Y" ? "Present" : "Not Present"}</span></p>
                            <p><span className="text-gray-500">PAN_AD:</span> <span className="text-black">{ucc.Primary_Holder_PAN_Aadhaar_Status === "VALID" ? "Valid" : "Invalid"}</span></p>
                            <p><span className="text-gray-500">Bank:</span> <span className="text-black">{["Bank1_Status", "Bank2_Status", "Bank3_Status", "Bank4_Status", "Bank5_Status"].some(k => ucc[k] === "VALID") ? "Valid" : "Invalid"}</span></p>
                          </HoverBox>
                        </div>
                      </td>

                      {/* Bank Detail (1–5) */}
                      <td className="px-2 py-3 align-middle">
                        <div className="relative group flex items-start justify-center gap-1 min-w-0 w-full">
                          <span className="min-w-0 flex-1 whitespace-normal break-words">
                            {banks[0] ? `${banks[0].bank} / ${banks[0].acc}` : "N/A"}
                          </span>

                          <InfoIcon show={banks.length > 0} />

                          {banks.length > 0 && (
                            <HoverBox>
                              {banks.map((b) => (
                                <p key={b.idx}>
                                  <span className="text-gray-500">Bank {b.idx}:</span>{" "}
                                  <span className="text-black">{b.bank} / {b.acc}</span>
                                </p>
                              ))}
                            </HoverBox>
                          )}
                        </div>
                      </td>

                      {/* Nominee */}
                      <td className="px-1 py-3 align-middle">
                        <div className="relative group flex items-start justify-center gap-1 min-w-0 w-full">
                          <span className="min-w-0 whitespace-normal break-words">
                            {ucc.Nomination_Flag === "Y" ? "Yes" : "No"}
                          </span>

                          <InfoIcon />

                          <HoverBox>
                            {ucc.Nominee_1_Name || ucc.Nominee_2_Name || ucc.Nominee_3_Name ? (
                              <>
                                <p className="text-green-600 font-medium mb-1 border-b border-gray-200">Nominees present</p>
                                {ucc.Nominee_1_Name && <p><span className="text-gray-500">Nominee 1:</span> <span className="text-black">{ucc.Nominee_1_Name}</span></p>}
                                {ucc.Nominee_2_Name && <p><span className="text-gray-500">Nominee 2:</span> <span className="text-black">{ucc.Nominee_2_Name}</span></p>}
                                {ucc.Nominee_3_Name && <p><span className="text-gray-500">Nominee 3:</span> <span className="text-black">{ucc.Nominee_3_Name}</span></p>}
                              </>
                            ) : (
                              <p className="text-red-500 font-medium">No Nominees</p>
                            )}
                          </HoverBox>
                        </div>
                      </td>

                      {/* KYC */}
                      <td className="px-1 py-4">
                        <span className={clsx("px-3 py-2 rounded-full text-xs font-medium", badge.cls)}>
                          {badge.text}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="text-sm text-gray-600 px-2">Search investor to view UCC</p>
      )}
    </div>

  );
};

export default UccKycCards;

/* ===== SMALL UI HELPERS ===== */

const InfoIcon = ({ show = true }) => (
  <span className="shrink-0 w-4 h-4 flex items-center justify-center">
    {show ? <BsInfoCircleFill className="w-3.5 h-3.5 text-blue-400" /> : null}
  </span>
);


const HoverBox = ({ children }) => (
  <div className="absolute bottom-full left-1/2 -translate-x-1/2 z-50 hidden group-hover:block pb-3">
    {/* Tooltip body */}
    <div className="relative bg-white border shadow-lg rounded-md p-2 text-xs w-max">
      {children}

      {/* Pointed notch */}
      <span className="absolute left-1/2 top-full -translate-x-1/2 w-0 h-0
        border-l-[6px] border-r-[6px] border-t-[10px]
        border-l-transparent border-r-transparent border-t-white"
      />
      {/* Border underlay for notch */}
      <span className="absolute left-1/2 top-full -translate-x-1/2 w-0 h-0
        border-l-[10px] border-r-[10px] border-t-[11px]
        border-l-transparent border-r-transparent border-t-gray-200 -z-10"
      />
    </div>
  </div>
);


const isValidField = (val) => {
  if (val === null || val === undefined) return false;
  if (typeof val === 'object') {
    const raw = val.$numberDouble ?? val.$numberLong ?? '';
    return raw !== '' && raw !== 'NaN';
  }
  if (typeof val === 'number') return !Number.isNaN(val);
  if (typeof val === 'string') return val.trim() !== '' && val !== 'NaN';
  return true;
};

const getStr = (val) => {
  if (!isValidField(val)) return '';
  if (typeof val === 'object') {
    return String(val.$numberDouble ?? val.$numberLong ?? '');
  }
  return String(val);
};
