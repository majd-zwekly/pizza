import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ErrorMessage from '../components/ErrorMessage.jsx'
import { clearCart, getCart } from '../server/cartService.js'
import { createOrder } from '../server/orderService.js'
import supabase from '../server/supabaseClient.js'
import { formatOrderId } from '../utils/orderId.js'

function Checkout() {
  const navigate = useNavigate()
  const [cart, setCart] = useState(() => getCart())
  const [form, setForm] = useState({ name: '', phone: '', address: '', deliveryMethod: 'delivery' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderId, setOrderId] = useState('')
  const [orderStatus, setOrderStatus] = useState('pending')

  const total = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0)

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
  }

  function handleDeliveryMethodChange(event) {
    setForm((current) => ({ ...current, deliveryMethod: event.target.value }))
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (form.deliveryMethod === 'delivery' && !form.address.trim()) {
      setError('Please enter a delivery address.')
      return
    }

    setIsSubmitting(true)

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) throw new Error('Please log in before placing an order.')

      const result = await createOrder({
        userId: user.id,
        customer: {
          ...form,
          address: form.deliveryMethod === 'delivery' ? form.address.trim() : undefined,
        },
        cart,
      })
      clearCart()
      setOrderId(result.orderId)
      setOrderStatus(result.status)
      setCart([])
    } catch (requestError) {
      console.error('Checkout failed:', requestError)
      setError(requestError.message || 'Unable to place your order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (orderId) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8">
        <p className="font-semibold uppercase tracking-[0.2em] text-primary">Order sent successfully</p>
        <h1 className="mt-3 text-4xl font-black text-slate-900">Thank you for your order</h1>
        <p className="mt-5 text-lg text-slate-600">Your order <strong>{formatOrderId(orderId)}</strong> was sent successfully.</p>
        <p className="mt-3 text-lg text-slate-600">Fulfilment: <strong className="capitalize text-primary">{form.deliveryMethod}</strong></p>
        <p className="mt-2 text-lg text-slate-600">Current status: <strong className="capitalize text-primary">{orderStatus.replaceAll('_', ' ')}</strong></p>
        <button type="button" onClick={() => navigate('/')} className="mt-8 rounded-lg bg-primary px-6 py-3 font-bold text-white hover:opacity-90">Back to home</button>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
      <p className="font-semibold uppercase tracking-[0.2em] text-primary">Almost there</p>
      <h1 className="mt-3 text-4xl font-black text-slate-900 sm:text-6xl">Checkout</h1>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_0.7fr]">
        <form onSubmit={handleSubmit} className="space-y-5 bg-white p-6 shadow-sm sm:p-8">
          <label className="block font-semibold text-slate-800">Full name<input required minLength="2" autoComplete="name" value={form.name} onChange={updateField} className="mt-2 w-full border border-slate-300 px-4 py-3" type="text" name="name" /></label>
          <label className="block font-semibold text-slate-800">Phone<input required inputMode="tel" autoComplete="tel" pattern="[0-9+()\\s-]{7,}" value={form.phone} onChange={updateField} className="mt-2 w-full border border-slate-300 px-4 py-3" type="tel" name="phone" /></label>
          <fieldset>
            <legend className="font-semibold text-slate-800">How would you like to receive your order?</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className={`cursor-pointer border px-4 py-4 transition ${form.deliveryMethod === 'delivery' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-slate-300'}`}>
                <input className="sr-only" type="radio" name="deliveryMethod" value="delivery" checked={form.deliveryMethod === 'delivery'} onChange={handleDeliveryMethodChange} />
                <span className="block font-bold text-slate-900">Restaurant delivery</span>
                <span className="mt-1 block text-sm font-normal text-slate-600">We deliver your order to your address.</span>
              </label>
              <label className={`cursor-pointer border px-4 py-4 transition ${form.deliveryMethod === 'pickup' ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-slate-300'}`}>
                <input className="sr-only" type="radio" name="deliveryMethod" value="pickup" checked={form.deliveryMethod === 'pickup'} onChange={handleDeliveryMethodChange} />
                <span className="block font-bold text-slate-900">Pickup from restaurant</span>
                <span className="mt-1 block text-sm font-normal text-slate-600">We will have your order ready for pickup.</span>
              </label>
            </div>
          </fieldset>
          {form.deliveryMethod === 'delivery' && <label className="block font-semibold text-slate-800">Delivery address<textarea required value={form.address} onChange={updateField} className="mt-2 min-h-28 w-full border border-slate-300 px-4 py-3" name="address" autoComplete="street-address" /></label>}
          {error && <ErrorMessage message={error} />}
          <button disabled={isSubmitting || !cart.length} className="w-full rounded-lg bg-primary px-6 py-3 font-bold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60" type="submit">{isSubmitting ? 'Placing order...' : 'Place order'}</button>
        </form>
        <aside className="h-fit bg-[#1D1D1D] p-6 text-white sm:p-8">
          <h2 className="text-2xl font-bold">Order summary</h2>
          {cart.length ? <><div className="mt-5 space-y-3 text-white/80">{cart.map((item) => <div key={item.id} className="flex justify-between gap-4"><span>{item.title} x {item.quantity}</span><span>${(Number(item.price) * item.quantity).toFixed(2)}</span></div>)}</div><div className="mt-6 border-t border-white/20 pt-4 text-xl font-bold">Total: ${total.toFixed(2)}</div></> : <p className="mt-5 text-white/70">Your cart is empty. Add a pizza before checkout.</p>}
          <Link to="/menu" className="mt-6 inline-block font-bold text-primary">Back to menu</Link>
        </aside>
      </div>
    </main>
  )
}

export default Checkout
