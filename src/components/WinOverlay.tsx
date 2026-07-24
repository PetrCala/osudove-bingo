type Props = {
  onClose: () => void
}

export default function WinOverlay({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 px-6">
      <div className="w-full max-w-xs rounded-2xl bg-white p-6 text-center shadow-xl">
        <p className="text-4xl font-bold text-amber-600">BINGO! 🍻</p>
        <p className="mt-3 text-stone-600">
          Zakřič to nahlas a dojdi si k sudu pro vítěznou.
        </p>
        <button
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-amber-500 py-3 font-semibold text-white active:bg-amber-600"
        >
          Hraju dál
        </button>
      </div>
    </div>
  )
}
