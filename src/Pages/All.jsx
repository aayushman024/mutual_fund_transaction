import React, { useEffect, useMemo, useState } from 'react'
import Header from '../components/Header'
import FiltersBar from '../components/FiltersBar'
import { useDispatch, useSelector } from 'react-redux'
import { getAllSMNames, getFilteredTransactions } from '../redux/allTransactions/AllTransactionsAction'
import { BsArrowRight } from "react-icons/bs";
import { FaDownload } from "react-icons/fa";
import toast, { Toaster } from 'react-hot-toast'
import { formatDateDDShortMonthNameYY } from '../utils/formatDate'
import { color } from '../Statuscolor/color'
import Loader from '../components/Loader'
import { FaSadTear } from 'react-icons/fa'
import { getSavedFilters } from '../redux/savedFilters/SavedFiltersAction'
import { getAllAmc, getRMNames } from '../redux/allFilterOptions/FilterOptionsAction'
import { CgSpinner } from 'react-icons/cg'
import NoteDropdown from '../components/NoteDropdown';
import { updateNote } from '../redux/transactions/TransactionsAction'
import { resetNoteUpdateStatus } from '../redux/transactions/TransactionSlice'

const initialFilters = {
  minDate: '',
  maxDate: '',
  amcName: '',
  schemeName: '',
  rmName: [],
  smName: '',
  type: '',
  sort: 'trxdate-desc',
  minAmount: '',
  maxAmount: '',
  transactionFor: '',
  status: [],
  approvalStatus: '',
  searchBy: 'family head',
  searchKey: ''
}

const filterConfig = {
  amount: true,
  date: true,
  type: true,
  trxFor: true,
  relationshipManager: true,
  serviceManager: true,
  status: true,
  approvalStatus: true,
  saveFilter: true
}

const All = () => {
  const [filters, setFilters] = useState(initialFilters)
  const [abortController, setAbortController] = useState(null)
  const { transactions, page, totalCount, totalAmount, status, error, uniqueSMList } = useSelector(state => state.allTransactions)
  const { amcList, typeList, schemesList, rmNameList, smNameList, statusList, approvalStatusList, transactionForList, error: listError } = useSelector(state => state.allFilterOptions)
  const { all } = useSelector(state => state.savedFilters)
  const [items, setItems] = useState(25);
  const [exportLoading, setExportLoading] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(true)
  const dispatch = useDispatch()
  const { permissions } = useSelector((state) => state.user.userData || {});

  const updateFilters = (value) => {
    setFilters(value)
  }

  const clearAllFilters = () => {
    setFilters(initialFilters)
  }

  const { noteUpdateStatus } = useSelector((state) => state.sessionalTransactions)
  const updateStatusAfter4s = (resetFunction) => {
    setTimeout(() => {
      dispatch(resetFunction())
    }, 4000);
  }

  useEffect(() => {
    dispatch(getSavedFilters())
    dispatch(getAllAmc())
    dispatch(getRMNames())
    dispatch(getAllSMNames())
    // dispatch(getSMNames())
    // dispatch(updateNote({ id, note, fractionId }))
  }, [])

  useEffect(() => {
    if (all?.filters.length && all?.active !== null && all?.active >= 0) {
      let params = new URLSearchParams(all.filters[all.active])
      let paramObj = {}
      for (const [key, value] of params.entries()) {
        paramObj[key] = value
      }
      if (paramObj.status) paramObj.status = paramObj?.status?.split(',')
      setFilters({ ...initialFilters, ...paramObj });
    }
  }, [all?.active])

  useEffect(() => {
    if (abortController) {
      abortController.abort()
    }
    let newController = new AbortController()
    setAbortController(newController)
    dispatch(getFilteredTransactions({ filters, items, signal: newController.signal }))

    return () => {
      if (newController) { newController.abort() }
    }
  }, [filters, items, dispatch])

  useEffect(() => {
    if (status === 'failed' && error) {
      toast.error(error)
    }
  }, [status, error])

  useEffect(() => {
    if (noteUpdateStatus === 'completed') {
      toast.success('Note updated')
    }
  }, [noteUpdateStatus])

  useEffect(() => {
    return () => dispatch(resetNoteUpdateStatus())
  }, [])

  const handleNoteUpdate = (id, note, fractionId) => {
    dispatch(updateNote({ id, note, fractionId }))
  }
  // side effect to reset all status and error 
  useEffect(() => {
    let statusArray = ['failed', 'completed']
    if (statusArray.includes(noteUpdateStatus)) {
      updateStatusAfter4s(resetNoteUpdateStatus)
    }
    if (error) { updateStatusAfter4s(resetError) }
  }, [, noteUpdateStatus, error])

  const handlePrev = () => {
    if (page > 1) {
      dispatch(getFilteredTransactions({ filters, items, page: page - 1 }))
    }
  }

  const handleNext = () => {
    if (transactions.length >= items) {
      dispatch(getFilteredTransactions({ filters, items, page: page + 1 }))
    }
  }


  // Create a SM set from transactions (ONLY FETCHES SM NAMES AS PER PAGES)
  const SmNamesList = useMemo(() => {
    const smSet = new Set();
    uniqueSMList.forEach(t => {
      if (t) smSet.add(t);
    });
    return ["", ...Array.from(smSet)];
  }, [uniqueSMList]);

  // Handle data export function
  const handleExport = () => {
    setExportLoading(true);
    // build query string from existing filters
    const qs = new URLSearchParams();
    qs.append('items', items.toString());
    Object.entries(filters).forEach(([key, val]) => {
      if (Array.isArray(val)) {
        val.forEach(v => qs.append(key, v));
      } else if (val != null && val !== '') {
        qs.append(key, val);
      }
    });

    // hit your export endpoint
    fetch(`${import.meta.env.VITE_API_URL}/api/ops-dash/export/filtered-transactions?${qs.toString()}`, {
      method: 'GET',
      credentials: 'include', // ensure session is sent
    })
      .then(async res => {
        if (!res.ok) {
          // Try to read JSON body
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Export failed');
        }

        // Grab filename from headers
        const cd = res.headers.get('Content-Disposition') || '';
        const m = cd.match(/filename="?([^"]+)"?/);
        const filename = m?.[1] || `export.xlsx`;
        return res.blob().then(blob => ({ blob, filename }));
      })
      .then(({ blob, filename }) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Export successful!', { autoClose: 4000 });
      })
      .catch(err => {
        console.error('Export error:', err);
        toast.error(err.message, { autoClose: 4000 });
      })
    .finally(() => {
      setExportLoading(false);
    });
  };


  const showLoading = <tr>
    <td
      className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
    ><Loader />
    </td>
  </tr>

  const notFound = (
    <tr>
      <td
        className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-orange-400 text-lg text-center flex flex-col items-center'
      >
        <FaSadTear className='text-5xl mb-3' />
        <span className='text-gray-700 text-xl font-bold text-center'>No Transactions Found!</span>
      </td>
    </tr>
  )

  return (
    <main className='w-full'>
      <div className='sticky top-0 bg-white w-full px-2 md:px-6 z-10'>
        <Header title='Transactions' />
        <hr className='border-b border-slate-100 w-full' />
        <div className='py-2'>
          <FiltersBar
            filters={filters}
            updateFilters={updateFilters}
            clearAllFilters={clearAllFilters}
            filterConfig={filterConfig}
            results={totalCount}
            aum={totalAmount}
            amcOptions={amcList}
            schemeOptions={schemesList}
            forOptions={transactionForList}
            typeOptions={typeList}
            rmNameOptions={rmNameList.filter(name => name?.trim())}
            smNameOptions={['Unassigned', ...SmNamesList.filter(name => name && name.trim())]}
            statusOptions={statusList}
            approvalStatusOptions={approvalStatusList}
          />
          {permissions?.includes("export_all_transactions_data") && (
            <div className='flex justify-end mr-5'>
              <button
                className={`flex items-center justify-center gap-2 w-40 px-4 py-2 mb-3 font-medium rounded-md border transition-colors duration-200 
                  ${exportLoading
                    ? 'bg-gray-200 border-gray-300 text-gray-500 cursor-not-allowed'
                    : 'border-gray-300 hover:border-blue-600 hover:bg-blue-500 hover:text-white'
                  }`}
                onClick={handleExport}
                disabled={exportLoading}
              >
                {exportLoading ? (
                  <CgSpinner className="animate-spin w-6 h-6" />
                ) : (
                  <>
                    <FaDownload className="w-4 h-4" />
                    <span>Export Data</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      <section className='px-2 md:px-6 w-full'>
        <article className='border max-h-[60vh] bg-gray-50 rounded-md overflow-x-scroll w-full md:w-[calc(100vw-152px)] min-h-[75vh] relative custom-scrollbar'>
          <table className='filtered-trx'>
            <thead className='bg-blue-50 sticky top-0 z-[1]'>
              <tr className='font-medium text-nowrap py-3  text-gray-800'>
                <th className='text-sm'>S. No.</th>
                <th className='text-sm'>Status</th>
                <th className='text-sm'>Transaction date</th>
                <th className='text-sm'>Execution date</th>
                <th className='text-sm'>Transaction type</th>
                <th className='text-sm'>Pan number</th>
                <th className='text-sm'>Investor name</th>
                <th className='text-sm'>Family head</th>
                <th className='text-sm'>RM name</th>
                <th className='text-sm'>AMC name</th>
                <th className='text-sm'>Scheme name</th>
                <th className='text-sm'>Amount</th>
                <th className='text-sm'>Units</th>
                <th className='text-sm'>From scheme</th>
                <th className='text-sm'>SM name</th>
                <th className='text-sm'>Folio No.</th>
                <th className='text-sm'>From scheme option</th>
                <th className='text-sm'>Scheme Option</th>
                <th className='text-sm'>Frequency</th>
                <th className='text-sm'>Registrant</th>
                <th className='text-sm'>Transaction for</th>
                <th className='text-sm'>Payment mode</th>
                <th className='text-sm'>First trx amount</th>
                <th className='text-sm'>SIP/SWP/STP date</th>
                <th className='text-sm'>SIP Pause month</th>
                <th className='text-sm'>Tenure of SIP</th>
                <th className='text-sm'>Approval Status</th>
                <th className='text-sm'>Order ID</th>
                <th className='text-sm'>Order Platform</th>
                <th className='text-sm'>Cheque No.</th>
                <th className='text-sm'>Notes</th>
              </tr>
            </thead>

            <tbody className='divide-y px-3'>{
              status === 'pending' ? showLoading : !transactions.length ? notFound :
                transactions?.map((item, index) => {
                  let status = item.status
                  let approvalStatus = item.approvalStatus
                  let executionDate = item.createdAt
                  let folioNumber = item.folioNumber
                  let orderId = item.orderId
                  let orderPlatform = item.orderPlatform
                  let amount = item.amount
                  let note = item.note
                  let linkStatus = item.linkStatus
                  let sipSwpStpDate = item.sipSwpStpDate
                  let id = item._id
                  let type = item.category === 'switch' ? 'Switch' : item.transactionType

                  if (item.hasFractions) {
                    status = item.transactionFractions?.status
                    approvalStatus = item.transactionFractions?.approvalStatus
                    folioNumber = item.transactionFractions?.folioNumber
                    orderId = item.transactionFractions?.orderId
                    orderPlatform = item.transactionFractions?.orderPlatform
                    amount = item.transactionFractions?.fractionAmount
                    note = item.transactionFractions?.note
                    linkStatus = item.transactionFractions?.linkStatus
                    sipSwpStpDate = item.transactionFractions?.transactionDate
                    id = item.transactionFractions?._id
                  }
                  let statusColor = color.find(colorItem => colorItem.type === status)

                  return (
                    // <tr key={id} className='text-sm'>
                    <tr key={`${item._id}-${item.hasFractions ? item.transactionFractions?._id : 'main'}-${index}`} className='text-sm'>

                      <td>
                        <span className='relative'>
                          {(page - 1) * items + (index + 1)}
                          {item.hasFractions && <strong className='ms-1 absolute -top-1 left-full bg-purple-200 rounded-sm px-1 py- text-purple-800 text-[10px] leading-3'>F</strong>}
                        </span>
                      </td>
                      <td >
                        <span
                          className='px-2 py-1 rounded-full'
                          style={{ backgroundColor: statusColor.bgcolor, color: statusColor.color }}
                        >{statusColor.value}
                        </span>
                      </td>
                      <td>{formatDateDDShortMonthNameYY(item.transactionPreference)}</td>
                      <td>{formatDateDDShortMonthNameYY(executionDate)}</td>
                      <td>{type}</td>
                      <td>{item.panNumber}</td>
                      <td><span className='w-44 two-line-ellipsis'>{item.investorName}</span></td>
                      <td><span className='w-44 two-line-ellipsis'>{item.familyHead}</span></td>
                      <td><span className='w-44 two-line-ellipsis'>{item.relationshipManager}</span></td>
                      <td><span className='w-44 two-line-ellipsis'>{item.amcName}</span></td>
                      <td title={item.schemeName}><span className='w-44 two-line-ellipsis'>{item.schemeName}</span></td>
                      <td>{Number(amount).toLocaleString('en-In', {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                        style: 'currency',
                        currency: 'INR'
                      })}</td>
                      <td>{item.transactionUnits}</td>
                      <td title={item.fromSchemeName}><span className='w-44 two-line-ellipsis'>{item.fromSchemeName}</span></td>
                      <td><span className='w-44 two-line-ellipsis'>{item.serviceManager || 'N/A'}</span></td>
                      <td>{folioNumber}</td>
                      <td>{item.fromSchemeOption}</td>
                      <td>{item.schemeOption}</td>
                      <td>{item.frequency}</td>
                      <td><span className='w-44 two-line-ellipsis'>{item.registrantName}</span></td>
                      <td>{item.transactionFor}</td>
                      <td>{item.paymentMode}</td>
                      <td>{item.firstTransactionAmount}</td>
                      <td>{formatDateDDShortMonthNameYY(sipSwpStpDate)}</td>
                      <td>{item.sipPauseMonths}</td>
                      <td>{item.tenure}</td>
                      <td>{approvalStatus}</td>
                      <td>{orderId}</td>
                      <td>{orderPlatform}</td>
                      <td>{item.chequeNumber}</td>
                      <td>
                        <NoteDropdown
                          existingNote={note}
                          handleProceed={(updatedNote) => handleNoteUpdate(item._id, updatedNote, item.hasFractions ? item.transactionFractions?._id : null)}
                          status={noteUpdateStatus}
                          // heightTopOffset={176} // only for AT and TPR tab heightTopOffset is used and passed
                        />
                      </td>
                    </tr>)
                })}
            </tbody>
          </table>

        </article>

        <div className='flex gap-4 w-fit mt-4 mb-5 mx-auto rounded-full items-center justify-center'>
          <button
            title='Previous'
            onClick={handlePrev}
            disabled={page <= 1}
            className='px-4 py-1 rounded-md border flex gap-2 items-center text-gray-600 border-gray-200 focus:outline-2 focus:outline-blue-400 enabled:hover:bg-blue-50 enabled:hover:text-blue-700 enabled:hover:border-blue-200 disabled:text-gray-400'
          ><BsArrowRight className='rotate-180' />Prev</button>
          <span
            title='Current page'
            className='w-9 h-9 rounded-full bg-blue-500 text-gray-100 flex items-center justify-center'
          >{page}</span>
          <button
            title='Next'
            onClick={handleNext}
            disabled={totalCount <= (page * items)}
            className='px-4 py-1 rounded-md border flex gap-2 items-center text-gray-600 border-gray-200 focus:outline-2 focus:outline-blue-400 enabled:hover:bg-blue-50 enabled:hover:text-blue-700 enabled:hover:border-blue-200 disabled:text-gray-400'
          >Next<BsArrowRight /></button>

          {/* Select Entries to Show */}
          <select
            value={items}
            onChange={(e) => setItems(Number(e.target.value))}
            className='ml-5 px-3 py-1 rounded-md border border-gray-200 text-gray-700 focus:outline-none'
            title='Number of entries'
          >
            {[25, 50, 100, 200].map((count) => (
              <option key={count} value={count}>{count} entries</option>
            ))}
          </select>
        </div>

      </section>
      <Toaster />
    </main>
  )
}

export default All