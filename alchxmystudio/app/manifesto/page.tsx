const Manifesto = () => {
  return (
    <main>
      <section>
        <header className="pt-10">
          <h1 className="text-8xl font-serif">The Manifesto</h1>
        </header>
      </section>
      <article className="pl-4 pt-8 flex flex-col gap-5">
        <span>Updated: Wed, Dec 16, 2026, 9:30am, Los Angeles, CA</span>
        <ul className="list-disc pl-5">
          <li>Empowering individuals, partnerships, and small businesses</li>
          <li>
            Redistributing wealth and power to create conditions of mutual
            flourishing
          </li>
        </ul>
      </article>
    </main>
  );
};

export default Manifesto;
