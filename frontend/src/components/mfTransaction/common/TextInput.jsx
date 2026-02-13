import React from 'react'

function TextInput(props) {
  const { id, value, index, onChange, label, placeHolder, minLength, maxLength, required, disable, pattern, title } = props;

  return (
    <div className='flex flex-col gap-1'>
      <label
        htmlFor={`${id}-${index}`}
        className='text-gray-750 text-sm text-left'
      >{label}
      </label>

      <input
        type="text"
        className='bg-white text-black-900 rounded-full border border-inactive-border w-full py-1.5 px-3 text-sm outline-none focus-within:border-blue-700 disabled:border-gray-200'
        name={id}
        id={`${id}-${index}`}
        title={title}
        data-index={index}
        required={required}
        disabled={disable}
        maxLength={maxLength}
        minLength={minLength}
        placeholder={placeHolder}
        pattern={pattern}
        value={value}
        onChange={onChange} />
    </div>
  )
}

export default TextInput
