import React from 'react'

function PrimaryButton({ text, action, width, disable, type = 'submit', roundedFull = false }) {

  return (
    <button
      type={type}
      disabled={disable}
      style={{ width: width }}
      className={`bg-light-blue text-primary-white min-w-[120px] text-center px-5 py-2 enabled:hover:bg-dark-blue disabled:opacity-70 ${roundedFull ? 'rounded-full' : 'rounded-md'}`}
      onClick={action}
    >{text}
    </button>
  )
}

export default PrimaryButton
