import { FiShoppingCart } from 'react-icons/fi'

function AddToCartButton({ onClick }) {
    return (
        <button type="button" onClick={onClick} className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-bold text-white transition-opacity hover:opacity-90">
            <FiShoppingCart size={18} />
            Add to cart
        </button>
    )
}

export default AddToCartButton