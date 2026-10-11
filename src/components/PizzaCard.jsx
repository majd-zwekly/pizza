import fallbackImage from '../assets/home.webp'
function PizzaCard({ pizza, isSelected, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`pizza-card flex w-full flex-row overflow-hidden rounded-xl border border-primary border-l-[5px] bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${isSelected ? 'ring-2 ring-primary/20' : ''}`}
        >
            <span className="block w-44 shrink-0 p-2">
                <img
                    src={pizza.imageUrl || fallbackImage}
                    alt={pizza.title}
                    width="176"
                    height="112"
                    className="h-28 w-full rounded-lg object-cover"
                    loading="lazy"
                    decoding="async"
                    onError={(event) => {
                        event.currentTarget.src = fallbackImage
                    }}
                />
            </span>
            <span className="p-5">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">{pizza.category}</span>
                <span className="mt-1 block text-xl font-bold text-slate-900">{pizza.title}</span>
                <span className="mt-2 block text-sm leading-6 text-slate-600">{pizza.description}</span>
            </span>
        </button>
    )
}

export default PizzaCard