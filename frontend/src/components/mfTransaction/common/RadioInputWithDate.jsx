import React, { useEffect, useState } from 'react'
import { useRef } from 'react';
import getCurrentDate from '../../../utils/getCurrentDate';
import getCurrentDateTime from '../../../utils/getCurrentDateTime';
import { LuCalendar } from "react-icons/lu";

function RadioInputWithDate({ label, name, onChange, selectedValue }) {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedDateTime, setSelectedDateTime] = useState('');
  const [selectedOption, setSelectedOption] = useState(selectedValue);

  const dateRef = useRef(null);
  const dateTimeRef = useRef(null);

  const handleChange = (e) => {
    setSelectedOption(e.target.value);

    if (e.target.value === 'chooseDate') {
      e.target.value = selectedDate;
    }
    else if (e.target.value === 'chooseDateTime') {
      e.target.value = selectedDateTime;
    }
    onChange(e)
  }

  const onDateChange = (e) => {
    setSelectedDate(e.target.value);
    onChange(e)
  }

  const onDateTimeChange = (e) => {
    setSelectedDateTime(e.target.value);
    onChange(e)
  }

  useEffect(() => {
    if (selectedValue === 'ASAP')
      setSelectedOption(selectedValue)

  }, [selectedValue])

  const pillClass = (active) =>
    `shrink-0 cursor-pointer px-5 py-2 border rounded-full text-sm font-base transition
   ${active
      ? 'bg-blue-600 text-white border-blue-700'
      : 'bg-white text-blue-600 border-blue-700 hover:bg-blue-50'
    }`;

  const formatDateTime = (value) => {
    if (!value) return 'dd/mm/yyyy    hh:mm';
    const [date, time] = value.split('T');
    return `${date}   ${time}`;
  };








  return (
    <div className='flex flex-col text-nowrap'>
      <label className='text-gray-750 text-sm text-left'>{label}</label>
      <div className="flex flex-nowrap gap-3 mt-3">


        {/* <div className='relative text-left py-2 rounded-md outline outline-none focus-within:outline-blue-900'> */}
        <div className='flex items-center'>
          <label
            htmlFor='asap'
            // className={`relative rounded-md cursor-pointer px-4 py-2 ring-inset  ${selectedOption === 'ASAP' ? 'ring-light-blue ring-2 bg-light-blue/10 text-light-blue' : 'bg-transparent ring-inactive-border ring-1'} before:rounded-md before:absolute before:-inset-0 before:bg-primary-white before:-z-10`}
            className={pillClass(selectedOption === 'ASAP')}
          >ASAP</label>

          <input
            type="radio"
            checked={selectedOption === "ASAP"}
            name={name}
            id='asap'
            required
            value="ASAP"
            onChange={handleChange}
            // className='absolute top-1/2 left-0 -translate-y-1/2 mx-2 -z-20 accent-light-blue'
            className="hidden"
          />
        </div>

        <div className='flex items-center'>
          <label
            htmlFor="nextWorkingDay"
            className={pillClass(selectedOption === 'Next Working Day')}
          >
            Next Working Day
          </label>

          <input
            type="radio"
            name={name}
            id="nextWorkingDay"
            value="Next Working Day"
            checked={selectedOption === "Next Working Day"}
            onChange={handleChange}
            className="hidden"
          />
        </div>


        {/* Date Option Input */}
        {/* Date Option */}
        <div
          className="flex items-center rounded-full border border-gray-400 overflow-hidden cursor-pointer shrink-0"
          onClick={() => {
            setSelectedOption('chooseDate');
            onChange({ target: { name, value: selectedDate } });
            setTimeout(() => dateRef.current?.showPicker?.(), 0);
          }}
        >
          {/* LEFT */}
          <div className="flex items-center gap-2 px-4 py-1.5 bg-white text-black text-sm">
            <span className="font-medium">Select Date</span>
            <span className="text-sm">
              {selectedDate || 'dd/mm/yyyy'}
            </span>
          </div>

          {/* DIVIDER */}
          <div className="self-stretch w-px bg-gray-300" />

          {/* RIGHT */}
          <div className="relative px-3 py-1.5 bg-gray-100 flex items-center justify-center">
            <LuCalendar className="text-black text-xl" />
          </div>

          {/* REAL INPUT */}
          <input
            ref={dateRef}
            id='chooseDate'
            name={name}
            checked={selectedOption === "chooseDate"}
            type="date"
            min={getCurrentDate()}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              onChange(e);
            }}
            className="absolute opacity-0 pointer-events-none"
          />
        </div>





        {/* Date and Time Option Input */}
        {/* Date & Time Option */}
        <div
          className="flex items-center rounded-full border border-gray-400 overflow-hidden cursor-pointer shrink-0"
          onClick={() => {
            setSelectedOption('chooseDateTime');
            onChange({ target: { name, value: selectedDateTime } });
            setTimeout(() => dateTimeRef.current?.showPicker?.(), 0);
          }}
        >
          {/* LEFT */}
          <div className="flex items-center gap-2 px-4 py-1.5 bg-white text-black text-sm">
            <span className="font-medium">Select Date & Time</span>
            <span className="text-sm whitespace-pre">
              {formatDateTime(selectedDateTime)}
            </span>
          </div>

          {/* DIVIDER */}
          <div className="self-stretch w-px bg-gray-300" />

          {/* RIGHT */}
          <div className="relative px-3 py-1.5 bg-gray-100 flex items-center justify-center">
            <LuCalendar className="text-black text-xl" />
          </div>

          {/* REAL INPUT */}
          <input
            ref={dateTimeRef}
            type="datetime-local"
            name={name}
            disabled={selectedOption !== 'chooseDateTime'}
            min={getCurrentDateTime()}
            onChange={(e) => {
              setSelectedDateTime(e.target.value);
              onChange(e);
            }}
            className="absolute opacity-0 pointer-events-none"
          />
        </div>

      </div>
    </div>
  )
}

export default RadioInputWithDate