import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

export default function LegalPage({ title, description, sections = [] }) {
  return (
    <div className="min-h-screen bg-void text-ink-primary flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-28 pb-16 sm:px-6">
        <div className="glass-card rounded-3xl p-8 sm:p-10">
          <h1 className="font-display text-3xl font-bold text-white">{title}</h1>
          <p className="mt-3 text-sm text-ink-secondary">{description}</p>
          <div className="mt-8 space-y-6">
            {sections.map((sec) => (
              <div key={sec.heading} className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-cyan">
                  {sec.heading}
                </h2>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {sec.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
