export default function Home() {
  return (
    <>
      <div className="flex flex-col flex-1 items-center justify-center font-sans text-slate-900 dark:text-slate-50">
        <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-center py-10 px-4 sm:items-start">
          <section className="flex flex-col items-center gap-5 py-8 px-4 w-full">
            <div className="w-[60%]">
              <p className="text-center">
                Giving the power back to the people.
                <br /> Redistributing power to the places that need it.
              </p>
            </div>
          </section>
        </main>
        <footer>
          <p className="text-slate-900/30 dark:text-amber-50/30 pb-5">
            Last updated Dec 9, 2026 4:03 pm
          </p>
        </footer>
      </div>
    </>
  );
}
