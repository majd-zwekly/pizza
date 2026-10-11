import { FaHandshake } from 'react-icons/fa'
import { GiChefToque, GiWheat } from 'react-icons/gi'
import aboutImage from '../assets/about.webp'
import homeImage from '../assets/home.webp'
import FeatureCard from '../components/FeatureCard.jsx'

function About() {
  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:px-10">
      <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden text-center">
        <img
          src={aboutImage}
          alt="Fresh pizza with basil and mozzarella"
          loading="lazy"
          decoding="async"
          className="h-115 w-full object-cover sm:h-135"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/25 p-6">
          <div className="max-w-3xl text-white">
            <h1 className="text-4xl font-black uppercase tracking-[0.2em] text-white sm:text-6xl">Our story</h1>
            <div className="mx-auto mt-5 h-1 w-24 bg-primary" aria-hidden="true" />
            <h3 className="mt-5 text-lg font-semibold leading-8 sm:text-xl">
              From a small family pizzeria to a beloved local favorite, discover the passion behind every pizza we make.
            </h3>
          </div>
        </div>
      </section>
      <section className="relative left-1/2 mt-16 grid w-screen -translate-x-1/2 grid-cols-1 items-center gap-10 px-5 sm:px-8 md:grid-cols-2 md:gap-16 lg:px-10">
        <div>
          <h2 className="text-3xl font-black text-slate-900 sm:text-4xl">Our Beginning</h2>
          <div className="mt-4 h-1 w-24 bg-primary" aria-hidden="true" />
          <p className="mt-6 text-lg leading-8 text-slate-600">
            Pizza Delight was founded in 1998 by the Rossi family, who brought their secret recipes all the way from Naples, Italy. What started as a small family restaurant with just four tables has grown into a beloved establishment known for authentic flavors and quality ingredients.<br /><br />Antonio Rossi, our founder, learned the art of pizza-making from his grandfather in Naples. He was determined to bring those traditional techniques and flavors to a new audience, while maintaining the authentic methods that make Italian pizza so special.
          </p>
        </div>
        <img
          src={homeImage}
          alt="Pizza with fresh tomatoes and rosemary"
          loading="lazy"
          decoding="async"
          className="h-80 w-full rounded-xl object-cover sm:h-105"
        />
      </section>
      <section className="mx-auto mt-16 max-w-4xl text-center">
        <h2 className="text-3xl font-black text-slate-900 sm:text-4xl">Our Mission</h2>
        <div className="mx-auto mt-4 h-1 w-24 bg-primary" aria-hidden="true" />
        <p className="mt-6 text-lg leading-8 text-slate-600">
          At Pizza Delight, our mission is simple: to create exceptional pizzas using the freshest ingredients and traditional methods, served with love and care to our community. We believe that good food brings people together, and we're proud to be a part of your special moments.
        </p>
      </section>
      <section className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-5 md:grid-cols-3">
        <FeatureCard
          icon={<FaHandshake size={52} />}
          title="Community Focus"
          description="We're proud to be a part of this community. We support local events, schools, and organizations whenever possible."
        />
        <FeatureCard
          icon={<GiChefToque size={52} />}
          title="Traditional Method"
          description="Our dough is made fresh daily and left to rise for at least 24 hours, creating the perfect texture and flavor in every bite."
        />
        <FeatureCard
          icon={<GiWheat size={52} />}
          title="Quality Ingredients"
          description="We source only the freshest, highest-quality ingredients for our pizzas, from our imported Italian flour to local produce."
        />
      </section>
    </main>
  )
}

export default About
