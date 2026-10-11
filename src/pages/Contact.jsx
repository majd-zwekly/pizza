function Contact() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
      <div className="grid gap-12 lg:grid-cols-2">
        <section>
          <p className="font-semibold uppercase tracking-[0.2em] text-primary">Get in touch</p>
          <h1 className="mt-3 text-4xl font-black text-slate-900 sm:text-6xl">Contact us</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">Questions, catering, or just craving pizza? We would love to hear from you.</p>
          <div className="mt-8 space-y-3 text-slate-700">
            <p>123 Main Street, New York</p>
            <p>123-456-789</p>
            <p>hello@pizzadelight.com</p>
          </div>
        </section>
        <form className="space-y-5 bg-white p-6 shadow-sm sm:p-8">
          <label className="block font-semibold text-slate-800">Name<input className="mt-2 w-full border border-slate-300 px-4 py-3" type="text" name="name" /></label>
          <label className="block font-semibold text-slate-800">Email<input className="mt-2 w-full border border-slate-300 px-4 py-3" type="email" name="email" /></label>
          <label className="block font-semibold text-slate-800">Message<textarea className="mt-2 min-h-32 w-full border border-slate-300 px-4 py-3" name="message" /></label>
          <button className="rounded-lg bg-primary px-6 py-3 font-bold text-white hover:opacity-90" type="submit">Send message</button>
        </form>
      </div>
    </main>
  )
}

export default Contact
