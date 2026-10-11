import { useEffect, useState } from 'react'
import { FaCoffee, FaTruck } from 'react-icons/fa'
import { GiPizzaSlice } from 'react-icons/gi'
import { Link, useNavigate } from 'react-router-dom'
import homeImage from '../assets/home.webp'
import ErrorMessage from '../components/ErrorMessage.jsx'
import FeatureCard from '../components/FeatureCard.jsx'
import PizzaCard from '../components/PizzaCard.jsx'
import Spinner from '../components/spinnner.jsx'
import { getPizzas } from '../server/pizzaService.js'

function Home() {
    const navigate = useNavigate()
    const [pizzas, setPizzas] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function loadFeaturedPizzas() {
            try {
                const loadedPizzas = await getPizzas()
                setPizzas(loadedPizzas.slice(0, 4))
            } catch (requestError) {
                setError(requestError.message || 'Unable to load featured pizzas.')
            } finally {
                setIsLoading(false)
            }
        }

        loadFeaturedPizzas()
    }, [])

    return (
        <>
            <section className="relative isolate h-[400px] overflow-hidden bg-[#1D1D1D] lg:h-[470px]">
                <img
                    src={homeImage}
                    alt="Freshly baked Italian pizza"
                    fetchPriority="high"
                    decoding="async"
                    className="absolute inset-0 -z-10 h-full w-full object-cover"
                />
                <div className="absolute inset-0 -z-10 bg-black/55" />

                <div className="mx-auto flex h-full max-w-7xl items-center px-5 py-10 sm:px-8 lg:px-10">
                    <div className="mx-auto max-w-3xl text-center text-white sm:mx-0 sm:text-left">
                        <h1 className="text-5xl font-black leading-tight sm:text-6xl lg:text-7xl">
                            Authentic Italian <span className="text-primary">Pizzas</span> Delivered To Your Door
                        </h1>
                        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-white/90 sm:mx-0 sm:text-xl sm:leading-9">
                            Hand-Crafted With Premium Ingredients, Our Pizzas Bring The Authentic Taste Of Italy To Your Home.
                        </p>
                    </div>
                </div>
            </section>

            <section className="bg-white px-5 py-20 text-center sm:px-8 lg:px-10">
                <h1 className="text-4xl font-black text-slate-900 sm:text-5xl">Checkout Our Menu</h1>
                <div className="mx-auto mt-5 h-1 w-25 rounded-full bg-primary" />

                {isLoading && (
                    <div className="mt-10 flex justify-center" aria-label="Loading featured pizzas">
                        <Spinner size="lg" />
                    </div>
                )}

                {error && !isLoading && <ErrorMessage message={error} />}

                {!isLoading && !error && (
                    <>
                        <div className="mx-auto mt-10 flex max-w-6xl flex-wrap justify-center gap-5">
                            {pizzas.map((pizza) => (
                                <div key={pizza.id} className="w-full sm:w-[calc(50%-0.625rem)]">
                                    <PizzaCard
                                        pizza={pizza}
                                        isSelected={false}
                                        onClick={() => navigate('/menu')}
                                    />
                                </div>
                            ))}
                        </div>
                        <Link to="/menu" className="mt-8 inline-block rounded-lg bg-primary px-6 py-3 font-bold text-white transition-opacity hover:opacity-90">
                            View Full Menu
                        </Link>
                    </>
                )}

                <h2 className="mt-20 text-4xl font-black text-slate-900 sm:text-5xl">Delivered in 30 minutes</h2>
                <div className="mx-auto mt-5 h-1 w-25 rounded-full bg-primary" />
                <h3 className="mx-auto mt-6 max-w-2xl text-lg font-medium leading-8 text-slate-600 sm:text-xl">
                    You can order your food by following a simple three steps process
                </h3>

                <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-5 md:grid-cols-3">
                    <FeatureCard
                        icon={<GiPizzaSlice size={52} />}
                        title="Enjoy Your Food"
                        description="Enjoy the best quality Pizza, hand-crafted with premium ingredients. Bringing to you the authentic taste of Italy"
                    />
                    <FeatureCard
                        icon={<FaTruck size={52} />}
                        title="Delivery & Pickup"
                        description="Our riders will deliver your food with in 30 minutes or you can also pickup your order from our restaurant"
                    />
                    <FeatureCard
                        icon={<FaCoffee size={52} />}
                        title="Order Your Food"
                        description="Order the food by just adding it to the cart and placing the order, our professional chefs will start preparing your food right away"
                    />
                </div>

                <h1 className="mt-20 text-4xl font-black text-slate-900 sm:text-5xl">Customer’s Testimonials</h1>
                <div className="mx-auto mt-5 h-1 w-25 rounded-full bg-primary" />
                <h3 className="mx-auto mt-6 max-w-2xl text-lg font-medium leading-8 text-slate-600 sm:text-xl">
                    Don&apos;t just take our word for it. Here&apos;s what pizza lovers have to say about Pizza Delight.
                </h3>
            </section>
        </>
    )
}

export default Home
