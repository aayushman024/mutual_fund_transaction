import React, { useEffect, useState } from 'react'
import { io } from "socket.io-client";
import DataTable from 'react-data-table-component'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux';
import { getGroupedTransactions, setServiceManager } from '../redux/groupedTransaction/GroupedTrxAction';
import Loader from '../components/Loader';
import { formatDate } from '../utils/formatDate';
import Header from '../components/Header';
import AssignSmModal from '../components/AssignSmModal';
import toast, { Toaster } from 'react-hot-toast';
import { LuListTodo, LuUserCheck2 } from 'react-icons/lu';
import { MdOutlineCheckBoxOutlineBlank } from 'react-icons/md';
import { RiExpandUpDownFill } from 'react-icons/ri';
import { addTransaction, resetAssignStatus, resetError, setshowAllDateTrans } from '../redux/groupedTransaction/GroupedTrxSlice';
import { FaSearch } from 'react-icons/fa';
import { fetchSMNamesFromZoho } from '../redux/allFilterOptions/FilterOptionsAction';
import MultiSelectMenu from '../components/MultiSelectMenu';
import ToggleButton from '../components/ToggleButton';

const Pending = () => {
    const [itemToUpdate, setItemToUpdate] = useState({ _id: null, familyHead: null, relationshipManager: null })
    const [isSmModalOpen, setIsSmModalOpen] = useState(false)
    const [searchParams, setSearchParams] = useSearchParams()
    const activeTab = searchParams.get('tab') || 'my';
    const dispatch = useDispatch()
    const { isLoading, error, assignStatus, data } = useSelector((state) => state.groupedTransactions)
    const [searchBy, setSearchBy] = useState('family head');
    const [selectedSMs, setSelectedSMs] = useState([]);
    const [searchKeyword, setSearchKeyword] = useState('');
    // const [filters, setFilters] = useState(initialFilters);
    // const [openDropdown, setOpenDropdown] = useState({});

    // toggle state
    const showAllDateTrans = useSelector((state) => state.groupedTransactions.showAllDateTrans);

    const {
        smNameList,
        status: fetchSmListStatus,
        error: fetchSmListError
    } = useSelector((state) => state.allFilterOptions)
    const navigate = useNavigate()

    const { permissions = [] } = useSelector(state => state.user.userData);

    // permission keys
    const canModifySm = permissions.includes('modify_service_manager');
    const canAssignSm = permissions.includes('assign_service_manager');
    const canSeePtFutureTransactions = permissions.includes('show_pt_future_transactions');

    // local state of opened/unopened rows
    const [openedRows, setOpenedRows] = useState({});

    useEffect(() => {
        const socket = io(`${import.meta.env.VITE_API_URL}`, { withCredentials: true });
        // socket.on("connect", () => {
        //   console.log("🔌 Connected to socket:", socket.id);
        // });

        socket.on("newTransaction", (txArray) => {
            // If server sends an array, grab first element
            const newTx = Array.isArray(txArray) ? txArray[0] : txArray;
            // Attach unopened flag (frontend only)
            const txWithFlag = { ...newTx, unopened: true };
            dispatch(addTransaction(txWithFlag));
        });

        return () => {
            socket.disconnect();
        };
    }, [dispatch]);

    useEffect(() => {
        dispatch(getGroupedTransactions({
            smFilter: activeTab,
            searchBy,
            searchKey: searchKeyword,
            smName: selectedSMs,
            showAllDateTrans
        }));
    }, [showAllDateTrans]);

    useEffect(() => {
        if (!searchParams.has('tab')) {
            setSearchParams({ 'tab': 'my' })
        }
    }, [])

    // Dispatch for SM Names API
    useEffect(() => {
        dispatch(fetchSMNamesFromZoho())
    }, [dispatch])

    useEffect(() => {
        //fetch data on SM filter change
        dispatch(getGroupedTransactions({
            smFilter: activeTab,
            searchBy,
            searchKey: searchKeyword,
            smName: selectedSMs,
            showAllDateTrans
        }));
    }, [selectedSMs, activeTab, searchBy, searchKeyword, showAllDateTrans]);


    useEffect(() => {
        if (searchKeyword) {
            dispatch(getGroupedTransactions({
                smFilter: activeTab,
                searchBy,
                searchKey: searchKeyword,
                smName: selectedSMs,
                showAllDateTrans
            }))
        }
    }, [searchBy])

    useEffect(() => {
        if (activeTab === 'all' && selectedSMs.length > 0) {
            dispatch(getGroupedTransactions({
                smFilter: activeTab,
                searchBy,
                searchKey: searchKeyword,
                smName: selectedSMs,
                showAllDateTrans
            }));
        }
    }, [selectedSMs, activeTab]);

    useEffect(() => {
        if (error) {
            toast.error(error)
            setTimeout(() => {
                dispatch(resetError())
            }, 3000);
        }
        if (assignStatus === 'completed') {
            toast.success('Service manager assigned')
            handleCloseModal()
            setTimeout(() => {
                dispatch(resetAssignStatus())
            }, 3000);
        }
    }, [error, assignStatus])

    function trimTo16letters(name) {
        if (!name) return ''
        if (name.length > 16) {
            return name.slice(0, 16) + '...';
        }
        return name;
    }

    const handleAssignSm = (_id, serialNumber, familyHead, relationshipManager, existingSm) => {
        setItemToUpdate({ _id, serialNumber, familyHead, relationshipManager, existingSm })
        setIsSmModalOpen(true)
    }

    const handleConfirmModal = (itemToUpdate, serviceManager) => {
        dispatch(setServiceManager({ ...itemToUpdate, serviceManager }))
    }

    const handleCloseModal = () => {
        setItemToUpdate({ _id: null, familyHead: null, relationshipManager: null })
        setIsSmModalOpen(false)
    }

    const handleTabChange = (tabName) => {
        setSearchParams({ tab: tabName })
        // Clear SM filter when tab changes
        if (tabName !== 'all') {
            setSelectedSMs([]);
        }
    }

    const handleSearch = () => {
        dispatch(getGroupedTransactions({
            smFilter: activeTab,
            searchBy,
            searchKey: searchKeyword,
            smName: selectedSMs,
            showAllDateTrans
        }))
    };

    const customstyles = {
        headRow: {
            style: {
                backgroundColor: "#F9FAFC",
                borderRadius: "0.25rem",
                border: "0",
                postion: "sticky",
                top: "0"
            }
        },
        headCells: {
            style: {
                color: "#1B2B44",
                fontWeight: "700",
                fontSize: "1.02rem"
            }
        },
        cells: {
            style: {
                fontSize: "0.9rem",
                paddingBlock: "0.5rem"

            }
        }


    }
    // Conditional row styles for unopened tx
    const conditionalRowStyles = [
        {
            when: (row) => (row.unopened && !openedRows[row._id]),
            style: {
                backgroundColor: '#BFDBFE', // tailwind blue-200/blue-400
            },
        },
    ];

    const columns = [
        {
            name: "S No.",
            cell: (row, index) => (
                <div className="flex items-center gap-2" onClick={() => handlclick(row)} style={{ cursor: 'pointer' }}>
                    {/*  dot if unopened */}
                    {row.unopened && !openedRows[row._id] && (
                        <span className="w-3 h-3 rounded-full bg-blue-600 inline-block"></span>
                    )}
                    {index + 1}
                </div>
            ),
            center: true,
            maxWidth: '20px'
        },
        {
            name: "Family Head",
            cell: (row) => (
                <div onClick={() => handlclick(row)} style={{ cursor: 'pointer' }} title={row.familyHead}>
                    {trimTo16letters(row.familyHead)}
                </div>
            ),
            center: false
        },
        {
            name: "RM Name",
            cell: (row) => (
                <div onClick={() => handlclick(row)} style={{ cursor: 'pointer' }} title={row.relationshipManager}>
                    {trimTo16letters(row.relationshipManager)}
                </div>
            ),
            center: false
        },
        {
            name: "Count",
            cell: (row) => (
                <div onClick={() => handlclick(row)} style={{ cursor: 'pointer' }}>
                    {row.count}
                </div>
            ),
            center: true,
            minWidth: "100px"
        },
        {
            name: "Pending Transactions",
            cell: (row) => (
                <div onClick={() => handlclick(row)} style={{ cursor: 'pointer' }} className='flex flex-col items-center gap-2'>
                    <div className='flex gap-1 justify-center overflow-auto'>
                        <p className='bg-[#f0f8f0] text-green-700 rounded-md p-2 font-semibold text-xs'>{row.totalPending} TC</p>
                        <p className='bg-[#EFF3FE] text-[#3C32E1] rounded-md p-2 font-semibold text-xs'>{row.sysPending} S</p>
                        <p className='bg-[#FEFBE8] text-[#F29800] rounded-md p-2 font-semibold text-xs'>{row.purchRedempPending} PR</p>
                        <p className='bg-[#FDF1F1] text-[#F53D59] rounded-md p-2 font-semibold text-xs'>{row.switchPending} SW</p>
                    </div>
                </div>
            ),
            center: true,
            minWidth: "208px"
        },
        {
            name: "SM Name",
            cell: (row, index) => (
                row.serviceManager ? (
                    canModifySm ? (
                        <div
                            role='button'
                            className='rounded-md border flex items-center py-[2px] hover:border-blue-300 hover:text-blue-600'
                            onClick={(e) => {
                                e.stopPropagation(); // Prevent row click
                                handleAssignSm(row._id, index + 1, row.familyHead, row.relationshipManager, row.serviceManager);
                            }}
                        >
                            <span className='px-1'>{trimTo16letters(row.serviceManager)}</span>
                            <RiExpandUpDownFill className='text-xl px-1' />
                        </div>
                    ) : (
                        <div style={{ cursor: 'pointer' }} onClick={() => handlclick(row)} title={row.serviceManager}>
                            {trimTo16letters(row.serviceManager)}
                        </div>
                    )
                ) : (
                    <button
                        style={{ pointerEvents: 'auto' }}
                        disabled={!canAssignSm}
                        className='rounded-md px-3 py-1 text-sm border enabled:hover:border-blue-700 enabled:hover:bg-blue-600 disabled:bg-blue-300 bg-blue-500 text-gray-50'
                        onClick={(e) => {
                            e.stopPropagation(); // Only assign, don’t navigate
                            handleAssignSm(row._id, index + 1, row.familyHead, row.relationshipManager);
                        }}
                    >
                        Assign SM
                    </button>
                )
            ),
            center: true,
            minWidth: '200px'
        },
        {
            name: "Execution date",
            cell: (row) => (
                <div onClick={() => handlclick(row)} style={{ cursor: 'pointer' }}>
                    {formatDate(row.createdAt)}
                </div>
            ),
            center: true,
            minWidth: "180px",
            sortable: true
        }
    ];


    const handlclick = (row) => {
        // Mark row as opened
        setOpenedRows(prev => {
            return { ...prev, [row._id]: true };
        });
        let params = new URLSearchParams()
        params.append('smFilter', activeTab)
        if (row.familyHead) { params.append('fh', row.familyHead) }
        params.append('showAllDateTrans', showAllDateTrans);
        navigate(`details?${params.toString()}`)
    }

    return (
        <div className='home-section w-full h-[100vh]'>
            <div className="first-section sticky top-0 z-30 flex justify-between items-center h-[12vh] px-2 md:px-6 ">
                <Header title='Pending Transactions' />
            </div>
            <div className="table-section h-[88vh] bg-[#F8FAFC] flex justify-center p-3">
                <div className='relative inner-section bg-white rounded-md  h-full w-full md:w-[87vw] lg:w-[90vw]  '>
                    <div className='flex justify-start p-2 px-3 border-2 '>
                        <h3 className='h-10 p-2'>Transaction Details</h3>
                        <div className='flex items-center gap-3 ms-auto'>

                        {/* Toggle button for all activeTabs with Particular permission*/}
                        {canSeePtFutureTransactions && (
                            <div className={`bg-gray-50 text-gray-700 flex items-center py-1 rounded-md px-2 md:flex
                                ${showAllDateTrans ? 'border-2 border-blue-500' : 'border border-gray-200'} `}>
                                <ToggleButton
                                    checked={showAllDateTrans}
                                    onChange={() => dispatch(setshowAllDateTrans(!showAllDateTrans))
                                    }
                                    label="Include Future Transactions"
                                />
                            </div>
                            )}

                           {/* SM Filter - Only shown when activeTab is 'all' */}
                        {activeTab === 'all' && (
                            <div className={`flex items-center`}>
                                <MultiSelectMenu
                                    selectedValues={selectedSMs}
                                    updateSelectedValues={(selected) => {
                                        setSelectedSMs(selected);
                                    }}
                                    list={smNameList.filter(name => name && name.trim() !== '')}
                                    defaultEmptyName="SM Name"
                                    width="220px"
                                />
                            </div>
                        )}

                        {/* Family Head Search */}
                        <div className={`hidden md:flex items-center text-sm border h-11`}>
                            <select
                                value={searchBy}
                                onChange={(e) => setSearchBy(e.target.value)}
                                className={'bg-gray-100 h-full text-sm focus:outline-none p-1'}
                            >
                                <option value="family head">Family Head</option>
                                <option value="investor name">Investor Name</option>
                                <option value="PAN">PAN</option>
                            </select>
                            <div className='h-full border-l'></div>
                            <input
                                type="text"
                                value={searchKeyword}
                                onChange={(e) => setSearchKeyword(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}  // Trigger search on Enter key
                                placeholder="Search Keywords"
                                className="ms-2 mx-1 text-sm focus:outline-none"
                            />

                            <button onClick={handleSearch} className="cursor-pointer h-full p-2 hover:bg-gray-50">
                                <FaSearch />
                            </button>
                        </div>

                        {/* Switch Tabs - All, My, Unassigned */}
                        <ul className="md:ms-0 flex h-[42px] shadow shadow-blue-100">

                            <li className="relative">
                                <input
                                    type="radio"
                                    value="all"
                                    checked={activeTab === "all"}
                                    onChange={(e) => handleTabChange(e.target.value)}
                                    name="filter-by-sm"
                                    id="all"
                                    className="absolute -z-10 top-0 left-0 peer"
                                />
                                <label
                                    htmlFor="all"
                                    title="All"
                                    className="cursor-pointer text-lg inline-block p-3 bg-gray-50 text-gray-800 transition-colors duration-300 ease-in-out peer-checked:bg-black peer-checked:text-gray-50 peer-checked:transition-none"
                                >
                                    <LuListTodo />
                                </label>
                            </li>
                            <li className="relative">
                                <input
                                    type="radio"
                                    value="my"
                                    checked={activeTab === "my"}
                                    onChange={(e) => handleTabChange(e.target.value)}
                                    name="filter-by-sm"
                                    id="my"
                                    className="absolute -z-10 top-0 left-0 peer"
                                />
                                <label
                                    htmlFor="my"
                                    title="My"
                                    className="cursor-pointer text-lg inline-block p-3 bg-gray-50 text-gray-800 transition-colors duration-300 ease-in-out peer-checked:bg-black peer-checked:text-gray-50 peer-checked:transition-none"
                                >
                                    <LuUserCheck2 />
                                </label>
                            </li>
                            <li className="relative">
                                <input
                                    type="radio"
                                    value="ua"
                                    checked={activeTab === "ua"}
                                    onChange={(e) => handleTabChange(e.target.value)}
                                    name="filter-by-sm"
                                    id="ua"
                                    className="absolute -z-10 top-0 left-0 peer"
                                />
                                <label
                                    htmlFor="ua"
                                    title="Unassigned"
                                    className="cursor-pointer text-lg inline-block p-3 bg-gray-50 text-gray-800 transition-colors duration-300 ease-in-out peer-checked:bg-black peer-checked:text-gray-50 peer-checked:transition-none"
                                >
                                    <MdOutlineCheckBoxOutlineBlank />
                                </label>
                            </li>
                        </ul>
                        </div>
                    </div>

                    <div className="mx-3 mb-2 md:hidden flex items-center text-sm border h-11">
                        <select
                            value={searchBy}
                            onChange={(e) => setSearchBy(e.target.value)}
                            className={'bg-gray-50 h-full text-sm focus:outline-none p-1'}
                        >
                            <option value="family head">Family Head</option>
                            <option value="investor name">Investor Name</option>
                            <option value="PAN">PAN</option>
                        </select>
                        <div className='h-full border-l'></div>
                        <input
                            type="text"
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}  // Trigger search on Enter key
                            placeholder="Search Keywords"
                            className="ms-2 mx-1 w-full text-sm focus:outline-none"
                        />

                        <button onClick={handleSearch} className="cursor-pointer h-full p-2 hover:bg-gray-50">
                            <FaSearch />
                        </button>
                    </div>

                    <div className='p-1'>
                        {isLoading ? <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'><Loader /></div>
                            : <DataTable
                                columns={columns}
                                data={data}
                                fixedHeader
                                highlightOnHover
                                pointerOnHover
                                onRowClicked={handlclick}
                                customStyles={customstyles}
                                conditionalRowStyles={conditionalRowStyles} // ✅ highlight unopened
                                fixedHeaderScrollHeight='72vh'
                            >
                            </DataTable>}
                    </div>

                </div>
            </div>

            <AssignSmModal
                isOpen={isSmModalOpen}
                title='Assign Service Manager'
                smNameList={smNameList}
                itemToUpdate={itemToUpdate}
                handleProceed={handleConfirmModal}
                handleCancel={handleCloseModal}
                status={assignStatus}
            />
            <Toaster />
        </div>
    )
}

export default Pending