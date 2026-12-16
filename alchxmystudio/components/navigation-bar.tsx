import Image from "next/image";
import Link from "next/link";

export default function Navigation() {
  return (
    <div className="py-3 flex justify-between items-center">
      <div className="flex items-center gap-1">
        <Link href="/">
          <Image /* Dark Mode Logo*/
            className="hidden dark:block h-11 w-11"
            src="/as-white.svg"
            alt="Alchxmy logo"
            width={12}
            height={12}
            priority
          />
        </Link>
        <Link href="/">
          <Image /* Light Mode Logo*/
            className="dark:hidden h-11 w-11"
            src="/as-black.svg"
            alt="Alchxmy logo"
            width={12}
            height={12}
            priority
          />
        </Link>
        <h1 className="font-black">ALCHXMY STUDIO</h1>
      </div>
      <div>
        <nav className="flex gap-6">
          <Link href="/manifesto">Manifesto</Link>
          <Link href="/lab">Laboratory</Link>
          <Link href="/compendium">Compendium</Link>
        </nav>
      </div>
    </div>
  );
}
