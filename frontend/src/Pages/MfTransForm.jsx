import { useEffect, useRef, useState } from 'react'
import PrimaryButton from '../components/mfTransaction/common/PrimaryButton';
import toast, { Toaster } from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { handleAdd as systematicAdd, resetSystematicData } from '../redux/mfTransaction/SystematicDataSlice';
import { handleAdd as purchRedempAdd, resetPurchRedempData } from '../redux/mfTransaction/PurchRedempDataSlice';
import { handleAdd as switchAdd, resetSwitchData } from '../redux/mfTransaction/SwitchDataSlice';
import { resetCommonData } from '../redux/mfTransaction/CommonDataSlice';
import { resetAllOptionLists } from '../redux/mfTransaction/OptionListsSlice';
import TabularTransaction from '../components/mfTransaction/TabularTransaction';
import FormHeader from '../components/mfTransaction/FormHeader';
import { handleAdd as transactionAdd, resetTransactions } from '../redux/mfTransaction/TransactionSlice';
import Tabs from '../components/mfTransaction/common/Tabs';
import { MdErrorOutline } from "react-icons/md";

//today updates
import Header from '../components/Header';
import UccKycTable from '../components/UccKycTable';
import { useNavigate } from 'react-router-dom';
const backendUrl = import.meta.env.VITE_API_URL;

// function MfTransForm() {
const MfTransForm = () => {

  const [hasReviewed, setHasReviewed] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const [didReset, setDidReset] = useState(false);
  const [isLoadingSubmission, setIsLoadingSubmission] = useState(false);
  const [newTransactionType, setNewTransactionType] = useState('systematic');

  //today updates
  const [name, setName] = useState("");
  const [uccList, setUccList] = useState([]);
  const [foliosFromIwell, setFoliosFromIwell] = useState([]);
  const [ucc, setUcc] = useState({});
  const [bseStatus, setBseStatus] = useState(1);
  const [overallKycStatus, setOverallKycStatus] = useState("KYC Rejected"); // Added state for overall KYC status
  const [amcList, setAmcList] = useState([]);
  const [folio, setFolio] = useState("");
  const [folioList, setFolioList] = useState([]);
  const [amount, setAmount] = useState('');
  const [pan, setPan] = useState("");
  const [amc, setAmc] = useState("");
  const [kycStatusData, setKycStatusData] = useState([]);
  const [selectedUccId, setSelectedUccId] = useState(null);
  const transactionRefs = useRef([]);
  const pendingScrollIndex = useRef(null);

  // get all data states from store 
  const transactions = useSelector(state => state.transactions);
  const commonData = useSelector(state => state.commonData.value);
  const systematicData = useSelector(state => state.systematicData.value);
  const purchRedempData = useSelector(state => state.purchRedempData.value);
  const switchData = useSelector(state => state.switchData.value);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  //today updates 
  const fetchKycStatus = async (pan) => {
    try {
      const response = await fetch(`${backendUrl}/api/data/kycstatuscheck`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Pan: pan,
          detailCheck: "N",
          detailedOutput: "N",
        }),
      });

      const jsonRes = await response.json();
      if (!response.ok) return;

      setKycStatusData(jsonRes);
    } catch (error) {
      console.error("Internal error fetching KYC:", error.message);
    }
  };

  const handlePanChange = (newPan) => {
    setPan(newPan);
    // clear old investor data immediately
    setUccList([]);
    setUcc({});
    setSelectedUccId(null);
    setFoliosFromIwell([]);
    if (newPan?.length === 10) {
      fetchUccData(newPan);
      fetchFolios(newPan);
      // fetchKycStatus(newPan);
    }
  };

  const handleNameChange = (newName) => {
    setName(newName);
  };

  const fetchUccData = async (panArg) => {
    if (!panArg || panArg.length !== 10) {
      setUccList([]);
      setUcc({});
      setSelectedUccId(null);
      return;
    }
    try {
      const response = await fetch(`${backendUrl}/api/data/ucc/?pan=${panArg}`, {
        method: "GET",
        credentials: "include",
      });
      const jsonData = await response.json();

      if (!response.ok) {
        setUccList([]);
        setUcc({});
        setSelectedUccId(null);
        console.error("Error fetching UCC");
        return;
      }

      setUccList(jsonData.data || []);
      if (!jsonData.data?.length) {
        setUcc({});
        setSelectedUccId(null);
      }
    } catch (error) {
      setUccList([]);
      setUcc({});
      setSelectedUccId(null);
      console.error("Internal server error while getting UCC data");
    }
  };

  const fetchFolios = async (panArg) => {
    if (!panArg || panArg.length !== 10) {
      setFoliosFromIwell([]);
      return;
    }
    try {
      const response = await fetch(
        `${backendUrl}/api/data/iwell-folios/?pan=${panArg}`,
        {
          method: "GET",
          credentials: "include",
        }
      );
      const jsonRes = await response.json();
      if (!response.ok) {
        setFoliosFromIwell([]);
        return;
      }

      setFoliosFromIwell(jsonRes.data || []);
    } catch (error) {
      setFoliosFromIwell([]);
      console.error("Internal server error while getting folios:", error.message);
    }
  };


  useEffect(() => {
    if (pendingScrollIndex.current === null) return;

    const idx = pendingScrollIndex.current;
    const node = transactionRefs.current[idx];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    pendingScrollIndex.current = null;
  }, [transactions.length]);


  useEffect(() => {
    if (pan?.length < 10) {
      setUccList([]);
      setFoliosFromIwell([]);
      setAmc("");
      setFolio("");
      setFolioList([])
      setUcc({});
      setAmount('')
      return;
    }
    fetchUccData();
    fetchFolios();
  }, [pan]);

  // method to update hasReviewed 
  const updateHasReviewed = (value) => {
    setHasReviewed(value)
  }

  const validateStepOne = () => {
    let alert = {
      type: 'error',
      header: 'Validation Error',
      message: ''
    }

    if (!commonData.transactionPreference) {
      alert.message = <span>Select <span className='text-sm font-semibold'>Transaction Preference</span></span>
      showErrorToast({ header: alert.header, message: alert.message }); return false;
    }
    if (!commonData.investorName) {
      alert.message = <span>Select <span className='text-sm font-semibold'>Investor Name</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    if (!commonData.panNumber) {
      alert.message = <span>Select <span className='text-sm font-semibold'>PAN Number</span></span>
      showErrorToast({ header: alert.header, message: alert.message }); return false;
    }
    if (!ucc || !ucc._id) {
      alert.message = <span>Select <span className='text-sm font-semibold'>UCC</span></span>
      showErrorToast({ header: alert.header, message: alert.message }); return false;
    }

    return true;
  }

  // method to validate and save systematic form data 
  const validateSystematic = (data, number) => {
    // default alert state 
    let alert = {
      type: 'error',
      header: 'Validation Error in Systematic Transaction ' + number,
      message: ''
    }


    if (!data.systematicMfAmcName) {
      alert.message = <span>Select one of the option in <span className='text-sm font-semibold '>MF (AMC) Name</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return;
    }
    else if (['STP', 'Capital Appreciation STP', 'SWP', 'Capital Appreciation SWP'].includes(data.systematicTraxType) && !data.systematicSourceScheme) {
      alert.message = <span>Select one of the option in <span className='text-sm font-semibold'>Source Scheme</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (['SIP', 'STP', 'Capital Appreciation STP'].includes(data.systematicTraxType) && !data.systematicSchemeName) {
      alert.message = <span>Select one of the option in <span className='text-sm font-semibold'>Scheme Name (Target Scheme)</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (!data.systematicFolio) {
      alert.message = <span>Select a <span className='text-sm font-semibold'>Folio</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (!data.systematicSchemeOption) {
      alert.message = <span>Select <span className='text-sm font-semibold'>Scheme Option</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (data.systematicTraxFor === 'Pause' && !data.sipPauseMonths) {
      alert.message = <span>Select one of the option in <span className='text-sm font-semibold'>SIP Pause Months</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (data.systematicTraxType === 'SIP' && data.systematicTraxFor === 'Registration' && !data.systematicPaymentMode) {
      alert.message = <span>Select one of the option in <span className='text-sm font-semibold'>First Installment Payment Mode</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    } else if (['SIP', 'STP', 'SWP'].includes(data.systematicTraxType) && data.systematicTraxFor === 'Registration' && !data.systematicFrequency) {
      alert.message = (<span> Select <span className='text-sm font-semibold'>Frequency</span> </span>);
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    } else if (['STP', 'Capital Appreciation STP'].includes(data.systematicTraxType) && data.systematicTraxFor === 'Cancellation' && !data.firstTransactionAmount) {
      alert.message = (<span> Enter the <span className='text-sm font-semibold'>First Transaction Amount</span> </span>);
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    } else if (data.systematicPaymentMode === 'Cheque' && !data.systematicChequeNumber) {
      alert.message = (<span> Enter the <span className='text-sm font-semibold'>Cheque Number</span> </span>);
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }

    return true;
  }

  // method to validate and save purchase/redemption form data 
  const validatePurchRedemp = (data, number) => {

    // default alert state 
    let alert = {
      type: 'error',
      header: 'Validation Error in Purchase/Redemption Transaction ' + number,
      message: ''
    }

    if (!data.purch_RedempTraxType) {
      alert.message = <span><span className='text-sm font-semibold'>Transaction Type</span> is required</span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (!data.purch_redempMfAmcName) {
      alert.message = <span><span className='text-sm font-semibold'>MF (AMC) Name</span> is required</span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (!data.purch_redempFolio) {
      alert.message = <span>Select a <span className='text-sm font-semibold'>Folio</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (!data.purch_redempSchemeName) {
      alert.message = <span><span className='text-sm font-semibold'>Scheme Name</span> is required</span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (!data.purch_redempSchemeOption) {
      alert.message = <span>Select <span className='text-sm font-semibold'>Scheme Option</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (data.purch_RedempTraxType === 'Purchase' && !data.purch_redempPaymentMode) {
      alert.message = <span>Select one of the option in <span className='text-sm font-semibold'>Payment Mode</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }

    return true;
  }

  // method to validate and save Switch form data 
  const validateSwitch = (data, number) => {

    // default alert state
    let alert = {
      type: 'error',
      header: 'Validation Error in Switch Transaction ' + number,
      message: ''
    }

    if (!data.switchMfAmcName) {
      alert.message = <span>Select one of the option in <span className='text-sm font-semibold'>MF (AMC) Name</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (!data.switchFolio) {
      alert.message = <span>Select a <span className='text-sm font-semibold'>Folio</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (!data.switchFromScheme) {
      alert.message = <span><span className='text-sm font-semibold'>From Scheme</span> is required</span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (!data.switchToScheme) {
      alert.message = <span><span className='text-sm font-semibold'>To Scheme</span> is required</span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (!data.switchFromSchemeOption) {
      alert.message = <span>Select <span className='text-sm font-semibold'>From Scheme Option</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }
    else if (!data.switchToSchemeOption) {
      alert.message = <span>Select <span className='text-sm font-semibold'>To Scheme Option</span></span>
      showErrorToast({ header: alert.header, message: alert.message });
      return false;
    }

    return true;
  }

  const collectTransactions = () => {
    let allTransactions = {
      commonData,
      systematicData: [],
      purchRedempData: [],
      switchData: []
    };

    let validationErrorOccurred = false;

    transactions.forEach((type, index) => {
      // Skip remaining iterations if validation error occurred
      if (validationErrorOccurred) return;

      switch (type) {
        case 'systematic':
          if (!validateSystematic(systematicData[index], index + 1)) {
            validationErrorOccurred = true;
            return;
          }
          allTransactions.systematicData.push(systematicData[index]);
          break;

        case 'purchRedemp': {
          const item = purchRedempData[index];

          if (!validatePurchRedemp(item, index + 1)) {
            validationErrorOccurred = true;
            return;
          }
          const selectedOption = item.purch_redempTransactionUnits_Amount;

          const isAmount = selectedOption === 'Amount in next question';
          const isUnitInput = selectedOption === 'Units in next question';
          const isUnitDirect = ['Redeem All Units', 'Long Term Units', 'Unlocked Units']
            .includes(selectedOption);

          const transformedItem = {
            ...item,

            // Amount column
            purch_redempTransactionAmount:
              isAmount
                ? Number(item.purch_redempTransactionAmount)
                : isUnitInput
                  ? Number(item.purch_redempTransactionUnits)
                  : null,

            // Units column ALWAYS shows selected option
            purch_redempTransactionUnits_Amount:
              isAmount || isUnitInput || isUnitDirect
                ? selectedOption
                : null,
          };

          allTransactions.purchRedempData.push(transformedItem);
          break;
        }

        case 'switch': {
          const item = switchData[index];
          if (!validateSwitch(item, index + 1)) {
            validationErrorOccurred = true;
            return;
          }

          const selectedOption = item.switchTransactionUnits_Amount;

          const isAmount = selectedOption === 'Amount in next question';
          const isUnitInput = selectedOption === 'Units in next question';
          const isUnitDirect = ['Switch All Units', 'Long Term Units', 'Unlocked Units']
            .includes(selectedOption);

          const transformedItem = {
            ...item,

            switchTransactionAmount:
              isAmount
                ? Number(item.switchTransactionAmount)
                : isUnitInput
                  ? Number(item.switchTransactionAmount)
                  : null,

            switchTransactionUnits_Amount:
              isAmount || isUnitInput || isUnitDirect
                ? selectedOption
                : null,
          };

          allTransactions.switchData.push(transformedItem);
          break;
        }

        default:
          // console.log('Unknown transaction type:', type);
          break;
      }
    });

    return { allTransactions, validationErrorOccurred };
  }

  const handleProceed = () => {
    if (currentStep === 1) {
      if (validateStepOne()) {
        setCurrentStep(2);
      }
      return;
    }

    if (currentStep === 2) {
      let alert = {
        type: 'error',
        header: 'Submission Error !',
        message: ''
      }

      const { allTransactions, validationErrorOccurred } = collectTransactions();
      if (validationErrorOccurred) return;

      if (!allTransactions.purchRedempData.length && !allTransactions.systematicData.length && !allTransactions.switchData.length) {
        alert.message = <span className='text-sm '>Please complete any one transaction before proceeding</span>;
        showErrorToast({ header: alert.header, message: alert.message });
        return;
      }

      setHasReviewed(false);
      setCurrentStep(3);
    }
  }

  const handleAddTransaction = () => {
    const newIndex = transactions.length; // index of new form, autoscroll to newly added form
    pendingScrollIndex.current = newIndex;

    dispatch(transactionAdd(newTransactionType));
    dispatch(systematicAdd());
    dispatch(purchRedempAdd());
    dispatch(switchAdd());
    setHasReviewed(false);

  };

  // method to submit form 
  const submitForm = async (e) => {
    e.preventDefault();
    setDidReset(false)

    // set loading state to true 
    setIsLoadingSubmission(true)

    let alert = {
      type: 'error',
      header: 'Submission Error !',
      message: ''
    }

    const { allTransactions, validationErrorOccurred } = collectTransactions();

    if (validationErrorOccurred) {
      setIsLoadingSubmission(false);
      return;
    }

    // show error alert if no form data has been filled or saved 
    if (!allTransactions.purchRedempData.length && !allTransactions.systematicData.length && !allTransactions.switchData.length) {
      alert.message = <span className='text-sm font-semibold'>Please complete any one transaction before submission</span>;
      showErrorToast({ header: alert.header, message: alert.message });
      setIsLoadingSubmission(false);
      return;
    }

    // api call to submit form data 
    const requestOptions = {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ formData: allTransactions })
    };
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/data`, requestOptions);
      const data = await response.json();

      if (!response.ok) {
        alert.message = data?.message ? <span className='text-sm font-semibold text-red-500'>{data.message}</span> : <span className='text-sm  text-red-500 font-semibold'>Server error! Try again later</span>;
        showErrorToast({ header: alert.header, message: alert.message });
        return;
      }

      // clear the form 
      dispatch(resetCommonData());
      dispatch(resetSystematicData());
      dispatch(resetPurchRedempData());
      dispatch(resetSwitchData());
      dispatch(resetAllOptionLists());
      dispatch(resetTransactions());
      setDidReset(true);
      setHasReviewed(false);
      // setCurrentStep(1);

      // Redirect to success page
      navigate('/mf-trans-success', { replace: true, state: { fromSubmit: true } });

    } catch (error) {
      console.error(error);
      alert.message = <span className='text-sm font-semibold text-red-500'>Server error! Try again later</span>;
      showErrorToast({ header: alert.header, message: alert.message });
    }
    finally {
      setIsLoadingSubmission(false)
    }
  }

  return (
    <div className='bg-[#F9F9F9] h-auto' >
      <Toaster />
      <div className="first-section sticky top-0 z-30 flex justify-between items-center h-[12vh] px-2 md:px-6 bg-white ">
        <Header title='MF Transaction Form' />
      </div>

      <form onSubmit={submitForm} className='mx-2 flex flex-col gap-y-8 pb-6 md:mx-8 min-h-[calc(100vh-12vh)] '>

        {currentStep === 1 && (
          // <div className='rounded-2xl bg-white p-6 shadow-sm flex flex-col gap-6 mt-5 border border-black'>
          <div className='rounded-2xl bg-white p-6 shadow-sm flex flex-col gap-6 mt-5 '>
            <div className='flex gap-6'>
              <span className={`h-1.5 flex-1 rounded-full ${currentStep >= 1 ? 'bg-blue-500' : 'bg-blue-200'}`}></span>
              <span className={`h-1.5 flex-1 rounded-full ${currentStep >= 2 ? 'bg-blue-500' : 'bg-blue-200'}`}></span>
              <span className={`h-1.5 flex-1 rounded-full ${currentStep >= 3 ? 'bg-blue-500' : 'bg-blue-200'}`}></span>
            </div>

            <FormHeader
              onPanChange={handlePanChange}
              onNameChange={handleNameChange}
            />


            <UccKycTable
              pan={pan}
              uccList={uccList}
              selectedUccId={selectedUccId}
              onSelect={(ucc) => {
                setUcc(ucc);
                setSelectedUccId(ucc._id);

                const hasNominee = ucc.Nomination_Flag === "Y";
                const panValid = ucc.Primary_Holder_PAN_Aadhaar_Status === "VALID";
                const isAadhaarValid = ucc["Aadhaar_Updated"] === "Y";
                const bankValid = [
                  "Bank1_Status",
                  "Bank2_Status",
                  "Bank3_Status",
                  "Bank4_Status",
                  "Bank5_Status",
                ].some((k) => ucc[k] === "VALID");

                setBseStatus(hasNominee && panValid && bankValid ? 1 : 0);
              }}
            />

            <div className="flex items-center justify-between p-3 bg-white">
              <button type='button' className='text-sm text-black-900 ml-3 hover:text-gray-700 bg-gray' >
                Cancel
              </button>
              <PrimaryButton
                type='button'
                action={handleProceed}
                disable={isLoadingSubmission}
                text='Proceed'
                width={'160px'}
                roundedFull={true}
              />
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className='rounded-2xl border border-gray-200 bg-white p-6 shadow-sm flex flex-col gap-3 mt-5'>
            <div className='flex gap-6'>
              <span className={`h-1.5 flex-1 rounded-full ${currentStep >= 1 ? 'bg-blue-500' : 'bg-blue-200'}`}></span>
              <span className={`h-1.5 flex-1 rounded-full ${currentStep >= 2 ? 'bg-blue-500' : 'bg-blue-200'}`}></span>
              <span className={`h-1.5 flex-1 rounded-full ${currentStep >= 3 ? 'bg-blue-500' : 'bg-blue-200'}`}></span>
            </div>

            <Tabs
              tabs={[
                { id: 'systematic', name: 'Systematic' },
                { id: 'purchRedemp', name: 'Purchase/Redemption' },
                { id: 'switch', name: 'Switch' },
              ]}
              onTabChange={(tab) => setNewTransactionType(tab)}
              activeTab={newTransactionType}
              isCollapsed={false}
              isAddVisible={true}
              addFormInstance={handleAddTransaction}
            />

            <div className="flex flex-col gap-4">{
              transactions.map((transaction, idx) => (
                <div className="scroll-mt-24"
                  key={idx}
                  ref={(el) => (transactionRefs.current[idx] = el)} // for auto scrolling to newly added form
                >
                  <TabularTransaction
                    // key={idx}
                    idx={idx}
                    transaction={transaction}
                    didReset={didReset}
                    hasReviewed={hasReviewed}
                    updateHasReviewed={updateHasReviewed}
                    allowCollapse={true}
                  />
                </div>
              ))
            }
            </div>

            <div className="flex items-center justify-between ">
              <button type='button' className='text-sm text-black-900 ml-3 hover:text-gray-700'
                onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))} >
                Previous
              </button>
              <PrimaryButton
                type='button'
                action={handleProceed}
                disable={isLoadingSubmission}
                text='Proceed'
                width={'160px'}
                roundedFull={true}
              />
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className='rounded-2xl border border-gray-200 bg-white p-6 shadow-sm flex flex-col gap-6 mt-5'>
            <div className='flex gap-6'>
              <span className={`h-1.5 flex-1 rounded-full ${currentStep >= 1 ? 'bg-blue-500' : 'bg-blue-200'}`}></span>
              <span className={`h-1.5 flex-1 rounded-full ${currentStep >= 2 ? 'bg-blue-500' : 'bg-blue-200'}`}></span>
              <span className={`h-1.5 flex-1 rounded-full ${currentStep >= 3 ? 'bg-blue-500' : 'bg-blue-200'}`}></span>
            </div>

            <div className='flex items-center justify-between'>
              <h3 className='text-xl font-semibold text-black'>Review Transactions</h3>
            </div>

            <div className="flex flex-col gap-4">{
              transactions.map((transaction, idx) => (
                <TabularTransaction
                  key={idx}
                  idx={idx}
                  transaction={transaction}
                  transactionType={transaction}
                  reviewMode={true}
                  onEdit={() => setCurrentStep(2)}
                  didReset={didReset}
                  hasReviewed={hasReviewed}
                  updateHasReviewed={updateHasReviewed}
                  allowCollapse={false}
                />
              ))
            }
            </div>

            <div className="flex items-center justify-between">
              <button type='button' className='text-sm text-black-900 ml-3 hover:text-gray-700'
                onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))} >
                Previous
              </button>
              <PrimaryButton
                type='submit'
                disable={isLoadingSubmission}
                text={isLoadingSubmission ? 'Submitting...' : 'Submit'}
                width={'160px'}
                roundedFull={true}
              />
            </div>
          </div>
        )}
      </form>
    </div>
  )
}

const showErrorToast = ({ header, message }) => {
  toast.custom(
    (t) => (
      <div className="flex items-center gap-3 px-2 py-2 rounded-full shadow-lg bg-red-50 border min-w-[320px] max-w-[800px]">
        <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center shrink-0">
          <svg width="20" height="20" viewBox="0 0 24 24" className="text-white">
            <path fill="currentColor" d="M12 2 1 21h22L12 2Zm0 6 1 7h-2l1-7Zm0 10a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z" />
          </svg>
        </div>

        <div className="flex-1">
          <p className="font-medium text-sm text-red-500">{header}</p>
          {message && <p className="text-xs text-gray-600">{message}</p>}
        </div>

        <button aria-label="Close" className="w-6 h-6 flex items-center justify-center font-bold text-black pr-2"
          onClick={() => toast.dismiss(t.id)} >
          ✕
        </button>
      </div>
    ),
    { duration: Infinity, position: 'top-right' }
  );
};


const showSuccessToast = ({ header, message }) => {
  toast.custom(
    (t) => (
      <div className="flex items-center gap-3 px-3 py-2 rounded-full shadow-lg bg-green-50 border max-w-[800px]">
        <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center shrink-0">
          <svg width="36" height="36" viewBox="0 0 24 24" className="text-white">
            <path
              fill="currentColor"
              d="M9.55 17.2 4.8 12.45l1.4-1.4 3.35 3.35 8.45-8.45 1.4 1.4-9.85 9.85Z"
            />
          </svg>
        </div>

        <div className="flex-1">
          <p className="font-medium text-sm text-green-600">{header}</p>
          {message && <p className="text-sm font-medium text-green-800 pr-2">{message}</p>}
        </div>
      </div>
    ),
    { duration: 2000, position: 'top-right' }
  );
};


export default MfTransForm
