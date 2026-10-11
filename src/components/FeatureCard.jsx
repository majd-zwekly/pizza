function FeatureCard({ icon, title, description }) {
    return (
        <article className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center text-slate-900">
                {icon}
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">{title}</h3>
            <p className="mt-2 leading-7 text-slate-600">{description}</p>
        </article>
    )
}

export default FeatureCard
