import { useEffect, useState } from "react";
import { BsInfoCircleFill } from "react-icons/bs";
import { FaUserCircle } from "react-icons/fa";
import localforage from "localforage";
import { holdingMap, taxStatusMap } from '../utils/map';
import clsx from "clsx";

const backendUrl = import.meta.env.VITE_API_URL;

/* ==== CACHE CONFIG (UNCHANGED) ==== */
const CACHE_PREFIX = "KYC_";
const CACHE_EXPIRY_TIME = 3600 * 1000;
const MAX_CACHE_SIZE = 100;

localforage.config({
  name: "MF Research",
  storeName: "kycStatusCache",
});

const getCacheOrder = async () =>
  (await localforage.getItem("cacheOrder")) || [];

const updateCacheOrder = async (order) =>
  localforage.setItem("cacheOrder", order);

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

const getKycStatus = async (pan) => {
  const cacheKey = `${CACHE_PREFIX}${pan}`;

  // Check if the KYC status is already in the cache
  const cached = await localforage.getItem(cacheKey);
  const now = Date.now();

  if (cached && now - cached.timestamp < CACHE_EXPIRY_TIME) {
    return cached;
  }

  // If not in cache or cache expired, make the API call
  const status = await fetchKycStatusApi(pan);
  if (!status) return null;

  status.timestamp = now;
  // Get the current cache order
  let order = await getCacheOrder();

  // remove existing key if present
  order = order.filter(k => k !== cacheKey);

  // If the cache size limit is reached, remove the oldest item
  if (order.length >= MAX_CACHE_SIZE) {
    await localforage.removeItem(order.shift());
  }

  // Add the new item to the cache and update the order
  order.push(cacheKey);
  await localforage.setItem(cacheKey, status);
  await updateCacheOrder(order);

  return status;
};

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
      {uccList?.length > 0 && (
        <>
          <p className="text-base font-medium px-1">UCC</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {uccList.map((ucc) => {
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

              const overallKyc = Object.keys(statusRank)
                .find(k => statusRank[k] === overallRank);

              const badge =
                !overallKyc
                  ? { text: "Checking KYC…", cls: "bg-gray-300 text-gray-700 animate-pulse" }
                  : overallKyc === "KYC Validated"
                    ? { text: "Validated", cls: "bg-green-500 text-white" }
                    : overallKyc === "KYC Registered"
                      ? { text: "Registered", cls: "bg-yellow-500 text-white" }
                      : { text: "Rejected", cls: "bg-red-500 text-white" };


              return (
                <div key={ucc._id} onClick={() => onSelect(ucc)}
                  className={clsx("rounded-xl bg-white cursor-pointer border overflow-hidden transition",
                    isSelected
                      ? "border-blue-600 ring-2 ring-blue-400 shadow-lg"
                      : "border-gray-300 hover:shadow-md"
                  )}
                >
                  {/* ===== TOP SECTION ===== */}
                  <div className="flex justify-between items-center bg-[#F3F8FF] px-5 py-2 border-b-2 border-dashed border-blue-600">
                    <div className="flex items-center gap-3">
                      <FaUserCircle className="text-4xl text-blue-400" />
                      <div>
                        <p className="font-semibold text-gray-900">
                          {ucc.Primary_Holder_First_Name}
                        </p>
                        <p className="text-sm text-gray-600">{ucc._id} </p>
                      </div>
                    </div>
                    <span className={clsx("px-4 py-2 rounded-full text-sm font-medium", badge.cls)}>
                      {badge.text}
                    </span>
                  </div>

                  {/* ===== BOTTOM SECTION ===== */}
                  <div className="bg-white px-5 py-4 text-sm mt-2 mb-2">
                    {/* ROW 1 */}
                    <div className="grid grid-cols-3 gap-4 mb-8">
                      <HoverInfo label="Joint 1"
                        value={ucc.Second_Holder_First_Name || "--"}
                        showIcon={!!ucc.Second_Holder_First_Name}
                      >
                        {ucc.Second_Holder_PAN ? (
                          <>
                            <p> PAN: {ucc.Second_Holder_PAN} </p>
                            <p> KYC:{" "} {joint1Kyc ? joint1Kyc.Status.replace("KYC ", "") : "Checking…"} </p>
                          </>
                        ) : (<p>Not available</p>)
                        }
                      </HoverInfo>

                      <HoverInfo label="Joint 2"
                        value={ucc.Third_Holder_First_Name || "--"}
                        showIcon={!!ucc.Third_Holder_First_Name}
                      >
                        {ucc.Third_Holder_PAN ? (
                          <>
                            <p> PAN: {ucc.Third_Holder_PAN} </p>
                            <p> KYC:{" "} {joint2Kyc ? joint2Kyc.Status.replace("KYC ", "") : "Checking…"} </p>
                          </>
                        ) : (<p>Not available</p>)
                        }
                      </HoverInfo>

                      <Info label="Tax / Holding"
                        value={`${taxStatusMap.get(ucc.Tax_Status) || ucc.Tax_Status} / ${holdingMap.get(ucc.Holding_Nature) || ucc.Holding_Nature}`}
                      />
                    </div>

                    {/* ROW 2 */}
                    <div className="grid grid-cols-3 gap-4">
                      {/* BSE */}
                      <HoverInfo
                        label="BSE Status"
                        value={bseStatus}
                        valueClass={bseStatus === "Active" ? "text-green-600" : "text-red-600"
                        }
                      >
                        <p>Nominee: {ucc.Nomination_Flag === "Y" ? "Present" : "Not Present"}</p>
                        <p>PAN_AD Status: {ucc.Primary_Holder_PAN_Aadhaar_Status === "VALID" ? "Valid" : "Invalid"}</p>
                        <p>
                          Bank Status:{" "}
                          {["Bank1_Status", "Bank2_Status", "Bank3_Status", "Bank4_Status", "Bank5_Status"].some(
                            (k) => ucc[k] === "VALID"
                          )
                            ? "Valid"
                            : "Invalid"}
                        </p>
                      </HoverInfo>

                      {/* BANK */}
                      <HoverInfo
                        label="Bank Detail"
                        value={
                          ucc.Bank_Name_1
                            ? `${ucc.Bank_Name_1.split(" ")[0]} / ${ucc.Account_No_1.slice(-4)}`
                            : "N/A"
                        }
                      >
                        {[1, 2, 3, 4, 5].map((i) => {
                          const bankName = ucc[`Bank_Name_${i}`];
                          const accNo = ucc[`Account_No_${i}`];

                          if (!bankName || !accNo) return null;

                          return (
                            <p key={i}>
                              <span className="text-gray-600"> Bank detail {i}: </span>{" "}
                              <span className="font-normal">
                                {bankName.split(" ")[0]} / {accNo.toString().slice(-4)}
                              </span>
                            </p>
                          );
                        })}
                      </HoverInfo>

                      {/* NOMINEE */}
                      <HoverInfo
                        label="Nominee"
                        value={ucc.Nomination_Flag === "Y" ? "Yes" : "No"}
                      >
                        {ucc.Nominee_1_Name || ucc.Nominee_2_Name || ucc.Nominee_3_Name ? (
                          <>
                            <p className="text-green-600 font-medium mb-1 border-b border-gray-200">
                              Nominees present
                            </p>
                            {ucc.Nominee_1_Name && <p>{ucc.Nominee_1_Name}</p>}
                            {ucc.Nominee_2_Name && <p>{ucc.Nominee_2_Name}</p>}
                            {ucc.Nominee_3_Name && <p>{ucc.Nominee_3_Name}</p>}
                          </>
                        ) : (
                          <p className="text-red-500 font-medium" >No Nominees</p>
                        )}
                      </HoverInfo>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default UccKycCards;

/* ===== SMALL UI HELPERS ===== */

const Info = ({ label, value }) => (
  <div>
    <p className="text-[#626262] text-sm">{label}</p>
    <p className="font-medium text-black">{value}</p>
  </div>
);

const HoverInfo = ({ label, value, valueClass, children, showIcon = true }) => (
  <div className="relative group">
    <p className="text-gray-500 text-xs">{label}</p>
    <div className="flex items-center gap-2">
      <p className={clsx("font-medium", valueClass)}>{value}</p>
      {showIcon && (<BsInfoCircleFill className="text-blue-400 text-sm" />)}
    </div>

    <div className=" absolute bottom-full -translate-x-1/2 left-1/2 z-20 hidden group-hover:block bg-white border shadow-md rounded-md p-2 text-xs w-max">
      {children}
    </div>
  </div>
);
