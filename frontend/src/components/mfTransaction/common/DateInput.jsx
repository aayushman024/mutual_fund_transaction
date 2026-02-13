import React from 'react'

function DateInput(props) {
  const { id, value, index, onChange, label, placeHolder, minDate, maxDate, required, disable, pattern } = props;

  // Handle date change and reset to blank if invalid date is entered
  const handleDateChange = (event) => {
    const inputDate = new Date(event.target.value);
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    if (inputDate < currentDate) {
      alert("Selected date cannot be in the past!");

      // Simulate an event object when resetting the value
      const newEvent = {
        target: {
          name: event.target.name,
          value: '',
          dataset: event.target.dataset,
        }
      };

      onChange(newEvent);
      return;
    }

    onChange(event);
  };

  return (
    <div className='flex flex-col gap-1'>
      <label
        htmlFor={`${id}-${index}`}
        className='text-[#656565] font-medium text-sm text-left'
      >{label}
      </label>

      <input
        type="date"
        className='bg-white text-black font-medium rounded-full border border-inactive-border w-full py-1.5 px-3 text-sm outline-none focus-within:border-blue-700 disabled:border-gray-200'
        name={id}
        id={`${id}-${index}`}
        data-index={index}
        required={required}
        disabled={disable}
        max={maxDate}
        min={minDate}
        placeholder={placeHolder}
        pattern={pattern}
        value={value}
        onChange={handleDateChange} />
    </div>
  )
}

export default DateInput
