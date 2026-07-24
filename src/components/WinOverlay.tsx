type Props = {
  onClose: () => void
}

export default function WinOverlay({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/60 px-6">
      <div className="w-full max-w-xs rounded-none border border-neutral-900 bg-white p-8 text-center">
        <p className="text-5xl font-bold uppercase tracking-wide text-neutral-900">BINGO! 🍻</p>
        <p className="mt-4 text-neutral-600">
          Zakřič to nahlas a dojdi si k sudu pro vítěznou.
        </p>
        <button
          onClick={onClose}
          className="mt-8 w-full rounded-none bg-neutral-900 py-3 font-semibold uppercase tracking-wide text-white active:bg-neutral-700"
        >
          Hraju dál
        </button>
      </div>
    </div>
  )
}
