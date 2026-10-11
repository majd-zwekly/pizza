import { useCallback, useEffect, useState } from 'react'
import { FiEdit3, FiPlus, FiTrash2 } from 'react-icons/fi'
import ErrorMessage from '../components/ErrorMessage.jsx'
import { createAdminMeal, deleteAdminMeal, getAdminMeals, updateAdminMeal } from '../server/adminMealService.js'
import { AdminPageShell, Empty, Loading, RefreshButton } from './AdminOrders.jsx'

const emptyForm = { id: null, title: '', description: '', imageUrl: '', price: [{ size: 'Small', price: '' }, { size: 'Medium', price: '' }, { size: 'Large', price: '' }] }

function AdminMeals() {
    const [meals, setMeals] = useState([])
    const [form, setForm] = useState(emptyForm)
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState('')

    const loadMeals = useCallback(async (refresh = false) => {
        if (refresh) { setIsRefreshing(true); setError('') }
        try { setMeals(await getAdminMeals()) } catch (requestError) { setError(requestError.message || 'Unable to load menu.') } finally { setIsLoading(false); setIsRefreshing(false) }
    }, [])
    useEffect(() => { loadMeals() }, [loadMeals])

    function openForm(meal = emptyForm) { setForm({ ...meal, price: meal.price?.length ? meal.price : emptyForm.price }); setIsFormOpen(true); setError('') }
    function updatePrice(index, field, value) { setForm((current) => ({ ...current, price: current.price.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item) })) }
    function addPriceRow() { setForm((current) => ({ ...current, price: [...current.price, { size: '', price: '' }] })) }
    function removePriceRow(index) { setForm((current) => ({ ...current, price: current.price.filter((_, itemIndex) => itemIndex !== index) })) }

    async function handleSubmit(event) {
        event.preventDefault(); setIsSaving(true); setError('')
        try {
            if (form.id !== null && form.id !== undefined) await updateAdminMeal(form.id, form)
            else await createAdminMeal(form)
            setIsFormOpen(false)
            setForm(emptyForm)
            await loadMeals(true)
        } catch (requestError) {
            setError(requestError.message || 'Unable to save pizza.')
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete(meal) {
        if (!window.confirm(`Delete ${meal.title}?`)) return
        try { await deleteAdminMeal(meal.id); setMeals((current) => current.filter((item) => item.id !== meal.id)) } catch (requestError) { setError(requestError.message || 'Unable to delete pizza.') }
    }

    return <AdminPageShell title="Pizza menu" description="Edit pizza details, sizes, prices, descriptions, and images." action={<div className="flex gap-3"><button type="button" onClick={() => openForm()} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 font-bold text-white hover:opacity-90"><FiPlus /> Add pizza</button><RefreshButton isRefreshing={isRefreshing} onClick={() => loadMeals(true)} /></div>}>
        {error && <ErrorMessage message={error} />}
        {isFormOpen && <form onSubmit={handleSubmit} className="mb-8 bg-white p-6 shadow-sm sm:p-8"><div className="flex items-center justify-between"><h2 className="text-xl font-black">{form.id ? 'Edit pizza' : 'Add pizza'}</h2><button type="button" onClick={() => setIsFormOpen(false)} className="font-bold text-slate-500 hover:text-primary">Cancel</button></div><div className="mt-6 grid gap-5 md:grid-cols-2"><label className="font-semibold">Pizza name<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-2 w-full border border-slate-300 px-4 py-3" /></label><label className="font-semibold">Image URL<input required value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} className="mt-2 w-full border border-slate-300 px-4 py-3" /></label><label className="font-semibold md:col-span-2">Description<textarea required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-2 min-h-24 w-full border border-slate-300 px-4 py-3" /></label></div><fieldset className="mt-6"><div className="flex items-center justify-between"><legend className="font-bold">Sizes and prices</legend><button type="button" onClick={addPriceRow} className="font-bold text-primary hover:underline">Add size</button></div><div className="mt-3 space-y-3">{form.price.map((item, index) => <div key={index} className="flex gap-2"><input required value={item.size} onChange={(event) => updatePrice(index, 'size', event.target.value)} aria-label={`Size ${index + 1}`} placeholder="Size" className="min-w-0 flex-1 border border-slate-300 px-3 py-3" /><input required type="number" min="0" step="0.01" value={item.price} onChange={(event) => updatePrice(index, 'price', event.target.value)} aria-label={`Price ${index + 1}`} placeholder="Price" className="w-32 border border-slate-300 px-3 py-3" /><button type="button" onClick={() => removePriceRow(index)} disabled={form.price.length === 1} aria-label={`Remove size ${index + 1}`} className="grid size-12 place-items-center border border-red-200 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"><FiTrash2 /></button></div>)}</div></fieldset><button disabled={isSaving} className="mt-7 rounded-lg bg-primary px-6 py-3 font-bold text-white disabled:opacity-60" type="submit">{isSaving ? 'Saving...' : 'Save pizza'}</button></form>}
        {isLoading ? <Loading /> : meals.length === 0 ? <Empty message="No pizzas found." /> : <div className="space-y-5">{meals.map((meal) => <article key={meal.id} className="flex w-full flex-col overflow-hidden bg-white shadow-sm sm:flex-row"><img src={meal['image-url']} alt={meal.title} className="h-48 w-full object-cover sm:h-auto sm:w-56" /><div className="flex flex-1 flex-col p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><h2 className="text-xl font-black">{meal.title}</h2><span className="text-sm font-bold text-primary">{meal.price?.length || 0} sizes</span></div><p className="mt-2 line-clamp-2 text-sm text-slate-600">{meal.description}</p><div className="mt-4 flex flex-wrap gap-2">{(meal.price ?? []).map((item) => <span key={item.size} className="bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{item.size}: ${item.price}</span>)}</div><div className="mt-auto flex gap-2 pt-5"><button type="button" onClick={() => openForm({ ...meal, imageUrl: meal['image-url'] })} className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 font-bold text-slate-700 hover:border-primary hover:text-primary"><FiEdit3 /> Edit</button><button type="button" onClick={() => handleDelete(meal)} aria-label={`Delete ${meal.title}`} className="grid size-10 place-items-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50"><FiTrash2 /></button></div></div></article>)}</div>}
    </AdminPageShell>
}

export default AdminMeals
