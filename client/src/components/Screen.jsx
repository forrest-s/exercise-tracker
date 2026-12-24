const column = 'w-full max-w-3xl mx-auto px-5'

// every page: what it is about at the top, the details on the logbook page below
export default function Screen({ top, children }) {
  return (
    <main className='flex-1 flex flex-col'>
      <div className={`${column} pt-6 pb-6 flex flex-col gap-4`}>{top}</div>
      {/* fills the screen on phones, a sheet on the desk on wider ones */}
      <div className={`${column} flex-1 bg-paper pt-5 pb-8 flex flex-col gap-4 md:rounded-xl md:mb-10`}>
        {children}
      </div>
    </main>
  )
}
