import React from 'react'

function NumberInput(props) {
  const { id, value, onChange, label, index, title, min, max, required, disable, step, updateCollapsed, gap = 1 } = props;

  const handleInvalidInput = (e) => {
    if (updateCollapsed)
      updateCollapsed(false);
  }

  return (
    <div className={`flex flex-col gap-${gap}`}>
      <label className='text-[#656565] font-medium text-sm text-left'
        htmlFor={`${id}-${index}`}
      >{label}
      </label>

      <input
        type="number"
        className='bg-white text-black font-medium rounded-full border border-inactive-border w-full py-1.5 px-3 text-sm outline-none focus-within:border-blue-700 disabled:border-gray-200 invalid:border-red-500 invalid:bg-red-50 focus:invalid:border-red-500 '
        name={id}
        id={`${id}-${index}`}
        data-index={index}
        required={required}
        disabled={disable}
        min={min}
        max={max}
        step={step ? step : 1}
        title={title}
        value={value}
        onInvalid={handleInvalidInput}
        onChange={onChange} />
    </div>
  )
}

export default NumberInput
