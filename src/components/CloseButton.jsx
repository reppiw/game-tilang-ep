import closeXImg from '../assets/close-x.png'

const SIZES = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
}

/**
 * Tombol tutup / keluar berbasis gambar silang merah tanpa kotak pembungkus.
 */
export default function CloseButton({ onClick, title = 'Tutup', size = 'md', className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 transition hover:scale-110 active:scale-95 focus:outline-none ${SIZES[size] ?? SIZES.md} ${className}`}
    >
      <img src={closeXImg} alt="" className="h-full w-full object-contain drop-shadow" draggable={false} />
    </button>
  )
}
