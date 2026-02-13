import React from 'react'

function RadioInput({ options, index, selectedOption, label, name, onChange, updateCollapsed, noWrap = false }) {
  // const [selectedOption, setSelectedOption] = useState('')

  const handleChange = (e) => {
    onChange(e)
  }

  const handleInvalidRadio = (e) => {
    if (updateCollapsed)
      updateCollapsed(false);
  }

  return (
    <div className='flex flex-col text-nowrap'>
      <label className='text-[#656565] font-medium text-sm text-left'>{label}</label>
      <div className={`flex ${noWrap ? 'flex-nowrap' : 'flex-wrap'} gap-8 mt-2`}>
        {options.map((option, idx) => (
          <label
            key={option}
            htmlFor={`${name}-${option}-${index}`}
            className='flex items-center gap-2 text-sm text-black font-medium cursor-pointer'
          >
            <input
              type="radio"
              checked={selectedOption === option}
              name={name}
              id={`${name}-${option}-${index}`}
              data-index={index}
              required={idx === 0}
              value={option}
              onChange={handleChange}
              onInvalid={idx === 0 ? handleInvalidRadio : undefined}
              className='h-4 w-4 accent-light-blue '
            />

            <span className='text-black font-medium'>{option}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

export default RadioInput
