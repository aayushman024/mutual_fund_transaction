import React from 'react'
import AddButton from './AddButton'

function Tabs({ tabs, onTabChange, activeTab, isCollapsed, isAddVisible, addFormInstance }) {

  return (
    <div className='flex flex-wrap items-center gap-4 border-b border-gray-200 mt-4 py-4'>
      <div className='flex flex-col gap-2'>
        <p className='text-sm text-gray-700'>What do you want to do ?</p>
        <div className='flex flex-wrap gap-2'>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type='button'
              disabled={isCollapsed}
              onClick={() => onTabChange(tab.id)}
              className={`rounded-full border px-5 py-2 font-semibold text-sm border-blue-500 transition-all duration-200 ${activeTab === tab.id
                  ? ' bg-blue-500 text-white'
                  : ' text-gray-800 hover:border-light-blue/60'
                }`}
              role='radio'
              aria-checked={activeTab === tab.id}
            >
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      <span className='ms-auto self-end'>
        {isAddVisible && <AddButton title={'Add transaction'} action={addFormInstance} />}
      </span>
    </div>
  )
}

export default Tabs 
