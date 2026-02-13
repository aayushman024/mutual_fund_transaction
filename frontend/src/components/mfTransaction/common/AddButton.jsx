import React from 'react'
import { BsPlusLg } from "react-icons/bs";

function AddButton({ action, title, text = 'Add Transaction' }) {
  return (
    <button
      title={title}
      onClick={action}
      type='button'
      className='flex items-center gap-2 rounded-full bg-light-blue px-4 py-2 text-sm text-primary-white shadow-sm hover:bg-dark-blue'
    >
      <span>{text}</span>
      <span className='flex h-5 w-5 items-center justify-center rounded-full border border-primary-white/90 text-xs'>
        <BsPlusLg />
      </span>
    </button>
  )
}

export default AddButton