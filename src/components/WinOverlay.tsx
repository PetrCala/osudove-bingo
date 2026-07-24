type Props = {
  onClose: () => void
}

export default function WinOverlay({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 px-6">
      <div className="w-full max-w-xs rounded-3xl bg-white p-6 text-center shadow-2xl">
        <p className="bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 bg-clip-text text-4xl font-extrabold text-transparent">BINGO! 🍻</p>
        <p className="mt-3 text-stone-600">
          Zakřič to nahlas a dojdi si k sudu pro vítěznou.
        </p>
        <button
          onClick={onClose}
          className="mt-6 w-full rounded-full bg-emerald-500 py-3 font-semibold text-white shadow-md shadow-emerald-500/25 transition-all duration-150 active:scale-95 active:bg-emerald-600"
        >
          Hraju dál
        </button>
      </div>
    </div>
  )
}
