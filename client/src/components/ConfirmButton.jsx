import { useRef } from 'react'

// asks before doing something that can't be undone. The children say what will be lost
export default function ConfirmButton({ label, title, action, onConfirm, disabled, className = 'button-plain text-correction', children }) {
  const dialog = useRef(null)

  return (
    <>
      <button type='button' className={className} disabled={disabled} onClick={() => dialog.current.showModal()}>{label}</button>
      <dialog ref={dialog} aria-label={title} className='m-auto w-80 max-w-[calc(100%-2rem)] rounded-xl bg-paper text-pencil p-5 backdrop:bg-black/60'>
        <form method='dialog' className='flex flex-col gap-3'>
          <h2>{title}</h2>
          <p>{children}</p>
          <div className='flex gap-3 mt-2'>
            <button className='button flex-1 bg-ink-pale text-ink'>Keep it</button>
            <button className='button flex-1 bg-correction text-on-correction' onClick={onConfirm}>{action}</button>
          </div>
        </form>
      </dialog>
    </>
  )
}
