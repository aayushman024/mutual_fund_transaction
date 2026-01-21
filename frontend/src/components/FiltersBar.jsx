import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { resetSchemeList } from "../redux/allFilterOptions/FilterOptionsSlice";
import SearchSelectMenu from "./SearchSelectMenu";
import SortMenu from "./SortMenu";
import { MdCurrencyRupee, MdFilterList } from "react-icons/md";
import { FiSave } from "react-icons/fi";
import { FaDownload, FaSearch, FaSpinner } from "react-icons/fa";
import { CiCalendarDate } from "react-icons/ci";
import { formatDateDDShortMonthNameYY } from "../utils/formatDate";
import RelativeDateModal from "./RelativeDateModal";
import {
  addSavedFilters,
  updateActiveSavedFilters,
} from "../redux/savedFilters/SavedFiltersAction";
import {
  resetAddStatus,
  setActiveAll,
} from "../redux/savedFilters/SavedFiltersSlice";
import MultiSelectMenu from "./MultiSelectMenu";
import { getAllSchemes } from "../redux/allFilterOptions/FilterOptionsAction";
import { filterKeyMap } from "../utils/map";
import toast from "react-hot-toast";

const sortOptions = [
  "Latest",
  "Oldest",
  "Amount: low to high",
  "Amount: high to low",
];
const sortMap = new Map();
sortMap.set("Latest", "trxdate-desc");
sortMap.set("Oldest", "trxdate-asc");
sortMap.set("Amount: low to high", "amount-asc");
sortMap.set("Amount: high to low", "amount-desc");

const reverseSortMap = new Map(
  [...sortMap].map(([key, value]) => [value, key])
);

function FiltersBar({
  filters,
  updateFilters,
  clearAllFilters,
  results,
  aum,
  filterConfig,
  amcOptions,
  schemeOptions,
  rmNameOptions,
  smNameOptions,
  statusOptions,
  approvalStatusOptions,
  reconcileStatusOptions,
  typeOptions,
  forOptions,
  handleExport,   //  For Export button
  exportLoading   //  For Export button
}) {
  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedMenuOption, setSelectedMenuOption] = useState("family head");
  const [isFilterListVisible, setIsFilterListVisible] = useState(false);
  const [sortBy, setSortBy] = useState("Latest");
  const dispatch = useDispatch();
  const minAmountRef = useRef(null);
  const maxAmountRef = useRef(null);
  const listRef = useRef(null);
  const viewListBtn = useRef(null);

  const { all, addStatus } = useSelector((state) => state.savedFilters);
  const { permissions } = useSelector((state) => state.user.userData || {});

  // Relative Date state
  const [isRelativeModalOpen, setIsRelativeModalOpen] = useState(false);
  const [relativeDateFilter, setRelativeDateFilter] = useState({
    direction: "",
    number: "",
    unit: "",
  });
  const [isRelativeActive, setIsRelativeActive] = useState(false);
  const [relativeRange, setRelativeRange] = useState(null);
  const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1); // used in relative date

  useEffect(() => {
    if (filters.amcName) dispatch(getAllSchemes(filters.amcName));
    else dispatch(resetSchemeList());
  }, [filters.amcName]);

  useEffect(() => {
    updateFilters({ ...filters, sort: sortMap.get(sortBy) });
  }, [sortBy]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    updateFilters({ ...filters, [name]: value });
  };

  const handleSearch = () => {
    // Trigger search based on `searchKeyword` and `selectedMenuOption`
    updateFilters({
      ...filters,
      searchBy: selectedMenuOption,
      searchKey: searchKeyword,
    });
  };

  const handleMinAmountChange = (e) => {
    const value = e.target.value;
    let prevValue = minAmountRef.current?.prevValue || "";

    if (prevValue !== value) {
      minAmountRef.current.prevValue = value;
      handleFilterChange(e);
    }
  };

  const handleMaxAmountChange = (e) => {
    const value = e.target.value;
    let prevValue = maxAmountRef.current?.prevValue || "";

    if (prevValue !== value) {
      maxAmountRef.current.prevValue = value;
      handleFilterChange(e);
    }
  };

  const handleSaveCurrentFilter = () => {
    if (all.filters?.length >= (import.meta.env.VITE_SAVED_FILTER_LIMIT || 3)) {
      let response = confirm(
        "The filter limit has been reached. The oldest filter will be removed to save the new one. Do you want to proceed?"
      );

      if (!response) {
        return;
      }
    }
    let filterSearchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (['searchBy', 'searchKey'].includes(key))
        continue
      if (Array.isArray(value) ? value.length : value) {
        filterSearchParams.append(key, value)
      }
    }
    let filterString = filterSearchParams.toString();
    dispatch(addSavedFilters({ at: filterString }));
  };

  useEffect(() => {
    if (addStatus === "completed") {
      toast.success("Saved");
      setTimeout(dispatch(resetAddStatus()), 3000);
    } else if (addStatus === "failed") {
      toast.error("Unable to save");
      setTimeout(dispatch(resetAddStatus()), 3000);
    }
  }, [addStatus]);

  const handleClearAll = () => {
    clearAllFilters();
    setSortBy("Latest");
    minAmountRef.current.value = "";
    maxAmountRef.current.value = "";
    setSearchKeyword("");
    setSelectedMenuOption("family head");

    setIsRelativeActive(false);
    setRelativeDateFilter({ direction: "", number: "", unit: "" });
    setRelativeRange(null);
  };

  const toggleListVisiblilty = () => {
    setIsFilterListVisible((prev) => !prev);
  };

  const handleClickOutside = (e) => {
    if (
      !listRef?.current?.contains(e.target) &&
      viewListBtn.current !== e.target
    ) {
      setIsFilterListVisible(false);
    }
  };
  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (searchKeyword)
      updateFilters({ ...filters, searchBy: selectedMenuOption });
  }, [selectedMenuOption]);

  return (
    <div className="flex flex-col text-sm text-gray-700">
      <div className="flex justify-start items-center flex-wrap gap-2">
        <p className="text-gray-700 font-medium text-lg">Filters</p>
        {filterConfig.saveFilter && (
          <div className="relative border rounded border-blue-300 flex h-6">
            <button
              ref={viewListBtn}
              title="saved filters"
              onClick={toggleListVisiblilty}
              className={`px-1 ${isFilterListVisible ? "bg-blue-200" : ""
                } hover:bg-blue-200`}
            >
              <MdFilterList className="text-blue-800 text-base" />
            </button>
            <div className="h-6 border-s border-s-blue-300"></div>
            <button
              title="save filter"
              onClick={handleSaveCurrentFilter}
              className="px-1 hover:bg-blue-200"
            >
              <FiSave className="text-blue-700 text-base font-light" />
            </button>

            {isFilterListVisible && (
              <ul
                ref={listRef}
                className="absolute p-3 z-10 shadow-md rounded-lg -left-16 md:-left-2 top-[calc(100%+4px)] bg-white border flex flex-col gap-3 max-w-[calc(97vw)] md:max-w-[calc(100vw-280px)] xl:max-w-[992px] overflow-x-auto"
              >
                {all.filters?.map((encodedString, index) => {
                  let searchParams = new URLSearchParams(encodedString);
                  let keys = searchParams.keys().toArray();
                  return (
                    <li
                      key={index}
                      role="button"
                      onClick={() => {
                        dispatch(setActiveAll(index));
                        dispatch(updateActiveSavedFilters({ atIdx: index }));
                      }}
                      className={`${all.active === index
                        ? "bg-blue-50 border-blue-300"
                        : " border-gray-200"
                        }  flex gap-1 items-center p-2 rounded-md border w-max md:w-max xl:w-full`}
                    >
                      {keys.map((key) => {
                        return (
                          <span key={key} className="relative">
                            <span
                              className={`text-gray-600 text-[.65rem] p-px px-[2px] leading-3 rounded  absolute -top-[50%] translate-y-1/2 left-2 text-nowrap ${all.active === index ? "bg-blue-50" : "bg-white"
                                }`}
                            >
                              {filterKeyMap[key] || key}
                            </span>
                            <span className="border text-gray-800 min-w-28 text-sm text-center inline-block text-nowrap rounded border-indigo-200 px-2 py-1">
                              {key === "sort"
                                ? reverseSortMap.get(searchParams.get(key))
                                : searchParams.get(key)}
                            </span>
                          </span>
                        );
                      })}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        <div className="flex items-center bg-blue-100 p-1 px-2 gap-2 rounded-md">
          <span className="text-[10px] leading-tight text-gray-500 ">
            Results
          </span>
          <span className="font-medium text-blue-800">{results}</span>
        </div>
        <div className="flex items-center bg-green-100 p-1 px-2 gap-2 rounded-md me-auto">
          <span className="text-[10px] leading-tight text-gray-500 ">
            Amount
          </span>
          <span className="font-medium text-green-800">
            ₹{" "}
            {Number(aum).toLocaleString("en-IN", {
              minimumFractionDigits: 0,
              maximumFractionDigits: 2,
            })}
          </span>
        </div>

        <div className="mx-3 flex items-center text-sm border rounded-md focus-within:ring-2 focus-within:ring-blue-500">
          <select
            value={selectedMenuOption}
            onChange={(e) => setSelectedMenuOption(e.target.value)}
            className={
              "bg-gray-50 h-full text-sm focus:outline-none p-1 rounded-s-md border-e hover:bg-gray-100"
            }
          >
            <option value="family head">Family Head</option>
            <option value="investor name">Investor Name</option>
            <option value="PAN">PAN</option>
          </select>

          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Search Keywords"
            className="ms-2 mx-1 w-full text-sm focus:outline-none"
          />

          <button
            onClick={handleSearch}
            className="rounded-e-md h-full p-2 hover:bg-gray-50"
          >
            <FaSearch />
          </button>
        </div>

        <SortMenu
          list={sortOptions}
          selectedValue={sortBy}
          updateSelected={(value) => setSortBy(value)}
          width="200px"
        />
        <button
          title="Clear all filters"
          onClick={handleClearAll}
          className="rounded-md border border-red-100 py-1 px-2 hover:border-red-500 hover:text-red-500"
        >
          Clear all
        </button>
        
        {/* Export Data button */}
        {permissions?.includes("export_all_transactions_data") &&
          (
            <button
              onClick={handleExport}
              disabled={exportLoading}
              className={`rounded-md border py-1 px-4 flex items-center gap-2 transition text-black ${exportLoading
                ? 'bg-gray-200 border-gray-300 text-gray-500 cursor-not-allowed'
                : 'border-gray-300 hover:border-blue-600 hover:bg-blue-500 hover:text-white'
                }`}
            >
              {exportLoading
                ? (<> <FaSpinner className="animate-spin" /> Exporting... </>)
                : (<> <FaDownload /> Export </>)}
            </button>
          )}
      </div>
      <div className="flex items-center gap-x-2 gap-y-2 my-3 text-sm text-gray-700 flex-wrap">
        {filterConfig.amount && (
          <div
            title="Amount"
            className="flex bg-white items-center rounded-md border"
          >
            <span className="text-base text-gray-500 px-1">
              <MdCurrencyRupee />
            </span>
            <input
              ref={minAmountRef}
              type="number"
              name="minAmount"
              id="filter-min-amount"
              placeholder="Min"
              title="Min amount"
              className={`bg-transparent focus:bg-gray-100 focus:outline-none text-sm w-[76px] p-1 text-center hover:bg-gray-100 placeholder:text-gray-500 ${!filters.minAmount ? "text-gray-500" : "text-blue-600"
                }`}
              onBlur={handleMinAmountChange}
            />
            <div className="h-7 border-s"></div>
            <input
              ref={maxAmountRef}
              type="number"
              name="maxAmount"
              id="filter-max-amount"
              placeholder="Max"
              title="Max amount"
              className={`bg-transparent focus:bg-gray-100 focus:outline-none text-sm w-[76px] p-1 text-center rounded-e-md hover:bg-gray-100 placeholder:text-gray-500 ${!filters.maxAmount ? "text-gray-500" : "text-blue-600"
                }`}
              onBlur={handleMaxAmountChange}
            />
          </div>
        )}
        {filterConfig.date && (
          <div className="flex bg-white items-center rounded-md border">
            <span className="text-xl ps-px">
              <CiCalendarDate />
            </span>

            <label
              htmlFor="min-date"
              className={`relative focus-within:bg-gray-100 text-sm w-[84px] p-1 text-center hover:bg-gray-100 ${!filters.minDate ? "text-gray-500" : "text-blue-600"
                }`}
            >
              {filters.minDate
                ? formatDateDDShortMonthNameYY(filters.minDate)
                : "From"}
              <input
                type="date"
                name="minDate"
                id="min-date"
                className="text-xs absolute left-0 -z-10"
                value={filters.minDate ? new Date(filters.minDate).toISOString().split("T")[0] : ""}
                onChange={handleFilterChange}
                onFocus={(e) => e.target.showPicker()}
              />
            </label>
            <div className="h-7 border-s"></div>
            <label
              htmlFor="max-date"
              className={`relative focus-within:bg-gray-100 text-sm w-[84px] p-1 text-center rounded-e-md hover:bg-gray-100 ${!filters.maxDate ? "text-gray-500" : "text-blue-600"
                }`}
            >
              {filters.maxDate
                ? formatDateDDShortMonthNameYY(filters.maxDate)
                : "To"}
              <input
                type="date"
                name="maxDate"
                id="max-date"
                className="text-xs absolute right-px -z-10"
                value={filters.maxDate ? new Date(filters.maxDate).toISOString().split("T")[0] : ""}
                onChange={handleFilterChange}
                onFocus={(e) => e.target.showPicker()}
              />
            </label>
          </div>
        )}

        <RelativeDateModal
          isOpen={isRelativeModalOpen}
          onClose={() => setIsRelativeModalOpen(false)}
          onApply={() => {
            const now = new Date();
            const number = parseInt(relativeDateFilter.number);
            const { direction, unit } = relativeDateFilter;

            if (!number || !direction || !unit) {
              console.warn("Invalid relative filter data. Aborting apply.");
              return;
            }

            let fromDate, toDate;

            const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
            const endOfMonth = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0);

            const startOfCalendarYear = (y) => new Date(y, 0, 1);
            const endOfCalendarYear = (y) => new Date(y, 11, 31);

            const startOfFinancialYear = (y) => new Date(y, 3, 1); // Apr 1
            const endOfFinancialYear = (y) => new Date(y + 1, 2, 31); // Mar 31 next year

            // --- Direction handling => Realtive Date logic ---
            
            // Include today
            if (direction === "current") {
              if (unit === "day") {
                fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                toDate = new Date(fromDate);
              } else if (unit === "month") {
                fromDate = startOfMonth(now);
                toDate = endOfMonth(now)
              } else if (unit === "calendarYear") {
                fromDate = startOfCalendarYear(now.getFullYear());
                toDate = endOfCalendarYear(now.getFullYear())
              } else if (unit === "financialYear") {
                const fyStartYear = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
                fromDate = startOfFinancialYear(fyStartYear);
                toDate = endOfFinancialYear(fyStartYear)
              }

              // Exclude today
            } else if (direction === "next") {
              if (unit === "day") {
                fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
                toDate = new Date(fromDate);
                toDate.setDate(toDate.getDate() + number - 1);
              } else if (unit === "month") {
                fromDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
                toDate = new Date(fromDate.getFullYear(), fromDate.getMonth() + number, 0)
              } else if (unit === "calendarYear") {
                fromDate = startOfCalendarYear(now.getFullYear() + 1);
                toDate = endOfCalendarYear(fromDate.getFullYear() + number - 1)
              } else if (unit === "financialYear") {
                const fyStartYear = now.getMonth() >= 3 ? now.getFullYear() + 1 : now.getFullYear();
                fromDate = startOfFinancialYear(fyStartYear);
                toDate = endOfFinancialYear(fyStartYear + number - 1)
              }

              // Exclude today
            } else if (direction === "last") {
              if (unit === "day") {
                toDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
                fromDate = new Date(toDate);
                fromDate.setDate(fromDate.getDate() - (number - 1));
              } else if (unit === "month") {
                fromDate = new Date(now.getFullYear(), now.getMonth() - number, 1);
                toDate = new Date(now.getFullYear(), now.getMonth(), 0)
              } else if (unit === "calendarYear") {
                const startYear = now.getFullYear() - number;
                fromDate = startOfCalendarYear(startYear);
                toDate = endOfCalendarYear(now.getFullYear() - 1)
              } else if (unit === "financialYear") {
                const fyStartYear = now.getMonth() >= 3 ? now.getFullYear() - number : now.getFullYear() - number - 1;
                fromDate = startOfFinancialYear(fyStartYear);
                toDate = endOfFinancialYear(fyStartYear + number - 1)
              }
            } else {
              console.error("❌ Invalid direction in relative filter");
              return;
            }

            //  // --- Normalize edges for all cases ---
            // fromDate.setHours(0, 0, 0, 0);
            // toDate.setHours(23, 59, 59, 999);

            // console.log("Final Applied Range (UTC):→", { minDate: fromDate.toISOString(), maxDate: toDate.toISOString(), });
            // console.log("🕑 Final Applied Range (IST) →", {
            //   minDateIST: fromDate.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
            //   maxDateIST: toDate.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }), });

            // const format = (d) => d.toISOString().split("T")[0];
            // const minDate = format(fromDate);
            // const maxDate = format(toDate);

            // updateFilters({
            //   ...filters,
            //   minDate,
            //   maxDate,
            // });

            // --- Normalize edges for all cases ---
            fromDate.setHours(0, 0, 0, 0);
            toDate.setHours(23, 59, 59, 999);

            const minDateISO = fromDate.toISOString();
            const maxDateISO = toDate.toISOString();

            // console.log(" Final Applied Range (frontend) →");
            // console.log(" From (IST):", fromDate.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }));
            // console.log(" To   (IST):", toDate.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }));
            // console.log(" From (UTC):", minDateISO);
            // console.log(" To   (UTC):", maxDateISO);

            updateFilters({
              ...filters,
              minDate: minDateISO,
              maxDate: maxDateISO,
            });

            setRelativeRange(relativeDateFilter); // for display in button
            setIsRelativeActive(true);
            setIsRelativeModalOpen(false);
            setRelativeDateFilter({ direction: "", number: "", unit: "" }); // optional reset
          }}

          filter={relativeDateFilter}
          setFilter={setRelativeDateFilter}
        />

        <button
          onClick={() => setIsRelativeModalOpen(true)}
          className={`rounded-md border py-1 px-2 flex items-center gap-1 ${isRelativeActive ? "border-2 border-blue-500 text-blue-700 bg-blue-50" : "border-blue-200 hover:border-blue-500 hover:text-blue-700"
            }`}
        >
          <CiCalendarDate />
          {
            relativeRange
              ? `${capitalize(relativeRange.direction)} ${relativeRange.number} ${capitalize(relativeRange.unit)}${relativeRange.number > 1 ? "s" : ""}`
              : "Relative Date"
          }
        </button>

        {filterConfig.type && (
          <MultiSelectMenu
            selectedValues={filters.type}
            updateSelectedValues={(item) =>
              handleFilterChange({ target: { name: "type", value: item } })
            }
            list={typeOptions}
            defaultEmptyName="Type"
            width="160px"
          />
        )}


        <SearchSelectMenu
          selectedValue={filters.amcName}
          updateSelected={(item) => {
            handleFilterChange({ target: { name: "amcName", value: item } });
          }}
          list={amcOptions}
          defaultEmptyName="AMC Name"
        />

        <SearchSelectMenu
          selectedValue={filters.schemeName}
          updateSelected={(item) => {
            handleFilterChange({ target: { name: "schemeName", value: item } });
          }}
          list={schemeOptions}
          defaultEmptyName="Scheme Name"
        />

        {filterConfig.relationshipManager && <MultiSelectMenu
          selectedValues={filters.rmName}
          updateSelectedValues={(item) => handleFilterChange({ target: { name: 'rmName', value: item } })}
          list={rmNameOptions}
          defaultEmptyName='RM Name'
        />}

        {filterConfig.serviceManager && (
          <MultiSelectMenu
            selectedValues={Array.isArray(filters.smName) ? filters.smName : []}
            updateSelectedValues={(item) =>
              handleFilterChange({ target: { name: "smName", value: item } })
            }
            list={smNameOptions} // Coming from backend, same as before
            defaultEmptyName="SM Name"
             width="200px"
          />
        )}

        {filterConfig.status && (
          <MultiSelectMenu
            selectedValues={filters.status}
            updateSelectedValues={(item) => {
              handleFilterChange({ target: { name: "status", value: item } });
            }}
            list={statusOptions}
            defaultEmptyName="Status"
          />
        )}

        {filterConfig.reconcileStatus && (
          <MultiSelectMenu
            selectedValues={filters.reconcileStatus}
            updateSelectedValues={(item) => {
              handleFilterChange({
                target: { name: "reconcileStatus", value: item },
              });
            }}
            list={reconcileStatusOptions}
            defaultEmptyName="Reconcile Status"
          />
        )}

        {filterConfig.trxFor && (
          <MultiSelectMenu
            selectedValues={Array.isArray(filters.transactionFor) ? filters.transactionFor : []}
            updateSelectedValues={(item) =>
              handleFilterChange({ target: { name: "transactionFor", value: item } })
            }
            list={forOptions}
            defaultEmptyName="Transaction For"
             width="180px"
          />
        )}

        {filterConfig.approvalStatus && (
          <MultiSelectMenu
            selectedValues={Array.isArray(filters.approvalStatus) ? filters.approvalStatus : []}
            updateSelectedValues={(item) =>
              handleFilterChange({ target: { name: "approvalStatus", value: item } })
            }
            list={approvalStatusOptions}
            defaultEmptyName="Internal Comment"  // earlier named as Approval List
          />
        )}

      </div>
    </div>
  );
}

export default FiltersBar;