type Props = {
  onClose: () => void
}

export default function WinOverlay({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-6">
      <div className="w-full max-w-xs rounded-2xl border border-amber-300/25 bg-[#241b13] p-6 text-center shadow-xl">
        <p className="font-serif text-4xl font-bold tracking-wide text-amber-300">BINGO! 🍻</p>
        <p className="mt-3 text-stone-300">
          Zakřič to nahlas a dojdi si k sudu pro vítěznou.
        </p>
        <button
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-amber-400 py-3 font-semibold text-stone-950 active:bg-amber-300"
        >
          Hraju dál
        </button>
      </div>
    </div>
  )
}
