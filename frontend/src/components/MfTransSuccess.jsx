import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { GoStack } from "react-icons/go";
import Header from '../components/Header';
import { FaArrowRightLong, FaRegCircleCheck } from 'react-icons/fa6';
import { BsCheckCircle } from 'react-icons/bs';

const MfTransSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const allowRef = useRef(!!location.state?.fromSubmit);

  useEffect(() => {
    // If not coming from submit, block access
    if (!allowRef.current) {
      navigate('/mf-trans-form', { replace: true });
      return;
    }

    // Clear state immediately so back won't allow success again
    if (location.state?.fromSubmit) {
      navigate(location.pathname, { replace: true, state: { fromSubmit: false } });
    }
  }, [location.state, location.pathname, navigate]);



  return (
    <div className='min-h-screen bg-white'>
      <div className='sticky top-0 z-30 flex justify-between items-center h-[12vh] px-2 md:px-6 bg-white'>
        <Header title='MF Transaction Form' disableBack={true} />
      </div>

      <main className='py-3 border-t border-gray-100'>
        <section className='  rounded-2xl shadow-sm px-6 md:px-12 py-10 md:py-14 max-w-3xl mx-auto flex flex-col items-center text-center gap-6'>
          {/* Animated success icon */}
          <div className="relative flex items-center justify-center">
            <span className="absolute inline-flex h-24 w-24 rounded-full bg-green-300 opacity-100 animate-ping" />
            <span className="absolute inline-flex h-20 w-20 rounded-full bg-green-100" />
            <BsCheckCircle className='relative text-8xl text-green-500 bg-white rounded-full' />
          </div>



          <div className='flex flex-col gap-2'>
            <h2 className='text-2xl md:text-3xl font-semibold text-gray-900'>Transaction Form Submitted Successfully</h2>
            <p className='text-[#5F6C72] mt-3'>
              Your mutual fund transaction request has been recorded.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-5 sm:w-auto">
            {/* Go to Dashboard with GoStack icon */}
            <button
              type="button"
              onClick={() => navigate('/', { replace: true })}
              className=" group min-w-[220px] font-semibold rounded-full border-2 border-[#2c77f6] text-[#2c77f6] px-8 py-2 flex items-center justify-center gap-3 hover:bg-blue-700 hover:border-blue-700 hover:text-white "
            >
              <GoStack size={18} className="text-[#2c77f6] group-hover:text-white" />
              <span>GO TO DASHBOARD</span>
            </button>

            {/* Add another transaction */}
            <button
              type="button"
              onClick={() => navigate('/mf-trans-form', { replace: true })}
              className="group  min-w-[220px] font-semibold rounded-full bg-[#2c77f6] border-2 border-[#2c77f6] text-white px-5 py-2 flex items-center justify-center gap-3  hover:bg-blue-700 hover:border-blue-700 hover:text-white transition-colors "
            >
              <span>ADD ANOTHER TRANSACTION</span>
              <FaArrowRightLong size={18} className="text-white group-hover:text-white" />
            </button>
          </div>
          <p className='text-xs text-gray-450'>
            Back navigation is disabled on this page.
          </p>
        </section>
      </main>
    </div>
  );
};

export default MfTransSuccess;
