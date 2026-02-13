import React, { useEffect, useMemo, useState } from 'react'
import SystematicForm from './SystematicForm';
import PurchRedempForm from './PurchRedempForm';
import SwitchForm from './SwitchForm';
import { handleRemove } from '../../redux/mfTransaction/TransactionSlice'
import { handleRemove as systematicRemove } from '../../redux/mfTransaction/SystematicDataSlice'
import { handleRemove as purchRedempRemove } from '../../redux/mfTransaction/PurchRedempDataSlice'
import { handleRemove as switchRemove } from '../../redux/mfTransaction/SwitchDataSlice'
import { useDispatch, useSelector } from 'react-redux';
import { IoIosArrowDown } from 'react-icons/io';
import { FiEdit2 } from 'react-icons/fi';
import { RiDeleteBinLine } from 'react-icons/ri';

function TabularTransaction({ idx, transaction, didReset, hasReviewed, updateHasReviewed, reviewMode = false, transactionType, onEdit, allowCollapse = true }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [summary, setSummary] = useState({
    count: idx + 1,
    transactionType: 'SIP',
    amcName: '',
    fromScheme: '',
    toScheme: '',
    amount: null,
    units: null,
  })

  // get systematic, purch/redemp, and switch data from store
  const systematicItem = useSelector(state => state.systematicData.value[idx]);
  const purchRedempItem = useSelector(state => state.purchRedempData.value[idx]);
  const switchItem = useSelector(state => state.switchData.value[idx]);

  // use useDispatch hook to use reducers 
  const dispatch = useDispatch();

  const effectiveTab = (reviewMode ? (transactionType || transaction) : transaction) || 'systematic';
  const canCollapse = allowCollapse && !reviewMode;

  // function to update summary 
  const updateSummary = () => {
    switch (effectiveTab) {
      case 'systematic':
        setSummary({
          count: idx + 1,
          transactionType: systematicItem.systematicTraxType,
          amcName: systematicItem.systematicMfAmcName,
          fromScheme: systematicItem.systematicSchemeName,
          toScheme: systematicItem.systematicSourceScheme,
          amount: systematicItem.sip_swp_stpAmount,
          units: null,
        })
        break;

      case 'purchRedemp':
        setSummary({
          count: idx + 1,
          transactionType: purchRedempItem.purch_RedempTraxType,
          amcName: purchRedempItem.purch_redempMfAmcName,
          fromScheme: purchRedempItem.purch_redempSchemeName,
          toScheme: '',
          amount: purchRedempItem.purch_redempTransactionAmount,
          units: null,
        })
        break;

      case 'switch':
        setSummary({
          count: idx + 1,
          transactionType: 'Switch',
          amcName: switchItem.switchMfAmcName,
          fromScheme: switchItem.switchFromScheme,
          toScheme: switchItem.switchToScheme,
          amount: switchItem.switchTransactionAmount,
          units: null,
        })
        break;

      default:
        break;
    }
  }

  const activeTabLabel = useMemo(() => {
    const labelMap = {
      systematic: 'Systematic',
      purchRedemp: 'Purchase/Redemption',
      switch: 'Switch',
    };
    return labelMap[effectiveTab] || 'Systematic';
  }, [effectiveTab]);

  const summaryItems = useMemo(() => ([
    { label: 'Transaction Type', value: summary.transactionType || '-' },
    { label: 'MF (AMC) Name', value: summary.amcName || '-' },
    { label: effectiveTab === 'switch' ? 'From Scheme' : 'Scheme Name', value: summary.fromScheme || '-' },
    { label: effectiveTab === 'switch' ? 'To Scheme' : 'Source Scheme', value: summary.toScheme || '-' },
    { label: 'Amount', value: summary.amount || '-' },
  ]), [summary, effectiveTab]);

  const reviewDetails = useMemo(() => {
    if (effectiveTab === 'systematic') {
      const details = [
        { label: 'Transaction Type', value: systematicItem.systematicTraxType },
        { label: 'Transaction For', value: systematicItem.systematicTraxFor },
        { label: 'Scheme Option', value: systematicItem.systematicSchemeOption },
        { label: 'Frequency', value: systematicItem.systematicFrequency },
        { label: 'MF (AMC) Name', value: systematicItem.systematicMfAmcName },
        { label: 'Scheme Name', value: systematicItem.systematicSchemeName },
        { label: 'Source Scheme', value: systematicItem.systematicSourceScheme },
        { label: 'Folio', value: systematicItem.systematicFolio },
        { label: 'SIP Amount', value: systematicItem.sip_swp_stpAmount },
        { label: 'Tenure of SIP', value: systematicItem.tenureOfSip_swp_stp },
        { label: 'SIP Date', value: systematicItem.sip_stp_swpDate },
        { label: 'First Transaction Amount', value: systematicItem.firstTransactionAmount },
        { label: 'First Installment Payment Mode', value: systematicItem.systematicPaymentMode },
      ];
      if (systematicItem.systematicPaymentMode === 'Cheque') {
        details.push({ label: 'Cheque Number', value: systematicItem.systematicChequeNumber });
      }
      return details;
    }

    if (effectiveTab === 'purchRedemp') {
      const details = [
        { label: 'Transaction Type', value: purchRedempItem.purch_RedempTraxType },
        { label: 'MF (AMC) Name', value: purchRedempItem.purch_redempMfAmcName },
        { label: 'Scheme Name', value: purchRedempItem.purch_redempSchemeName },
        { label: 'Scheme Option', value: purchRedempItem.purch_redempSchemeOption },
        { label: 'Folio', value: purchRedempItem.purch_redempFolio },
        { label: 'Transaction Units / Amount', value: purchRedempItem.purch_redempTransactionUnits_Amount },
        { label: 'Amount', value: purchRedempItem.purch_redempTransactionAmount || purchRedempItem.purch_redempTransactionUnits },
        { label: 'Payment Mode', value: purchRedempItem.purch_redempPaymentMode },
      ];
      if (purchRedempItem.purch_redempPaymentMode === 'Cheque') {
        details.push({ label: 'Cheque Number', value: purchRedempItem.purchaseChequeNumber });
      }
      return details;
    }

    return [
      { label: 'Transaction Type', value: 'Switch' },
      { label: 'MF (AMC) Name', value: switchItem.switchMfAmcName },
      { label: 'From Scheme', value: switchItem.switchFromScheme },
      { label: 'From Scheme Option', value: switchItem.switchFromSchemeOption },
      { label: 'To Scheme', value: switchItem.switchToScheme },
      { label: 'To Scheme Option', value: switchItem.switchToSchemeOption },
      { label: 'Folio', value: switchItem.switchFolio },
      { label: 'Transaction Units / Amount', value: switchItem.switchTransactionUnits_Amount },
      { label: 'Amount', value: switchItem.switchTransactionAmount },
    ];
  }, [effectiveTab, systematicItem, purchRedempItem, switchItem]);

  // method to handle tab change 
  const toggleCollapsed = () => {
    setIsCollapsed(prevState => !prevState)
  }

  // method to delete existing form instance at specified index 
  const removeFormInstance = (index) => {
    dispatch(handleRemove(index));

    // dispatch remove handlers of systematic and other states also 
    dispatch(systematicRemove(index))
    dispatch(purchRedempRemove(index))
    dispatch(switchRemove(index))

    // make hasReviewed false 
    updateHasReviewed(false);
  }

  // update isCollapsed state if invalid input errors 
  const updateCollapsed = (value) => {
    setIsCollapsed(value);
  }

  // side effect to update summary 
  useEffect(() => {
    updateSummary();

    return () => {
      setSummary({
        count: idx + 1,
        transactionType: '',
        amcName: '',
        fromScheme: '',
        toScheme: '',
        amount: null,
        units: null
      })
    }
  }, [systematicItem, purchRedempItem, switchItem, effectiveTab])

  useEffect(() => {
    if (reviewMode && transactionType) {
      setIsCollapsed(false);
    }
  }, [reviewMode, transactionType]);

  // side effect to handle reset after submission 
  useEffect(() => {
    if (didReset) {
      setIsCollapsed(false);
    }

  }, [didReset])

  // side effect to collapse after reviewed 
  useEffect(() => {
    if (!canCollapse) {
      setIsCollapsed(false);
      return;
    }
    if (hasReviewed) {
      setIsCollapsed(true);
    }
  }, [hasReviewed, canCollapse])

  useEffect(() => {
    if (reviewMode) {
      setIsCollapsed(false);
    }
  }, [reviewMode]);

  return (
    <div>
      <div className='flex items-center justify-between px-1 py-2'>
        <div className='text-base font-semibold text-black'>
          Transaction {idx + 1} <span className='text-black'> - </span> {activeTabLabel}
        </div>
        <div className='flex items-center gap-3'>
          {(reviewMode || isCollapsed) && (
            <button
              type='button'
              onClick={() => {
                if (reviewMode && onEdit) {
                  onEdit();
                  return;
                }
                setIsCollapsed(false);
              }}
              className='flex items-center gap-1 text-sm text-light-blue hover:text-dark-blue'
            >
              <FiEdit2 className='text-base' />
              Edit
            </button>
          )}
          <button
            type='button'
            onClick={() => removeFormInstance(idx)}
            className='flex items-center gap-1 text-sm text-red-500 hover:text-red-600'
            title='Delete'
          >
            <RiDeleteBinLine className='text-base' />
            Delete
          </button>
          {canCollapse && (
            <button
              type='button'
              className={`rounded-full border border-gray-200 p-2 text-light-blue transition-transform duration-300 hover:border-light-blue/60 ${isCollapsed ? 'rotate-180' : ''}`}
              onClick={toggleCollapsed}
              aria-label={isCollapsed ? 'Expand transaction' : 'Collapse transaction'}
            >
              <IoIosArrowDown />
            </button>
          )}
        </div>
      </div>

      <div className='border-t border-gray-300 px-2 pb-5 pt-4'>
        {isCollapsed && canCollapse ? (
          <div className='rounded-xl border border-gray-100 bg-gray-50 p-4'>
            <div className='grid gap-4 md:grid-cols-2'>
              {summaryItems.map((item) => (
                <div key={item.label} className='flex items-center justify-between gap-3 border-b border-gray-200/60 pb-2 text-sm last:border-b-0 last:pb-0'>
                  <span className='text-[#656565] font-normal'>{item.label}</span>
                  <span className='font-medium text-black'>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        ) : reviewMode ? (
          <div className='rounded-xl border border-gray-100 bg-gray-50 p-4 w-full min-w-0'>
            <div className='grid gap-4 md:grid-cols-2'>
              {reviewDetails.map((item) => (
                <div key={item.label} className='grid grid-cols-[1.5fr_auto_2fr] items-center gap-6 text-sm '>
                  <span className='text-gray-600 font-medium'>{item.label}</span>
                  <span className='text-[#454545] font-medium text-center '>:</span>
                  <span className='font-medium text-gray-900 '>{item.value || '-'}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <section className='transition-all duration-300'>
            {effectiveTab === 'systematic' ? (
              <SystematicForm index={idx} updateCollapsed={updateCollapsed} />
            ) : effectiveTab === 'purchRedemp' ? (
              <PurchRedempForm index={idx} updateCollapsed={updateCollapsed} />
            ) : (
              <SwitchForm index={idx} updateCollapsed={updateCollapsed} />
            )}
          </section>
        )}
      </div>
    </div>
  )
}

export default TabularTransaction
