import { useRef } from 'react'
import { TrashIcon } from '@heroicons/react/24/outline'

// a trash button that asks before deleting. The children explain what is deleted
export default function DeleteButton({ label, onDelete, children }) {
  const dialog = useRef(null)

  return (
    <>
      <button
        className='btn btn-xs bg-red-900 border-red-500 text-red-200 hover:text-red-500'
        aria-label={label}
        onClick={() => dialog.current.showModal()}
      >
        <TrashIcon className='h-4 w-4' />
      </button>
      <dialog ref={dialog} className='modal'>
        <form method='dialog' className='modal-box w-72 flex flex-col items-center gap-1 text-center border border-red-900 bg-red-200 text-black'>
          {children}
          <p>Hit delete to continue or cancel to go back.</p>
          <div className='modal-action'>
            <button className='btn btn-xs rounded-full'>Cancel</button>
            <button className='btn btn-xs rounded-full bg-red-700 text-white border-red-900' onClick={onDelete}>Delete</button>
          </div>
        </form>
      </dialog>
    </>
  )
}
