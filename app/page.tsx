import Image from "next/image";
import { Calculator } from "./components/Calculator";

export default function Home() {
    return (
        <div className="flex flex-col flex-1 items-center justify-center font-sans bg-slate-50 dark:bg-[#042f2e] text-slate-900 dark:text-slate-50">
            <main className="flex flex-1 w-full max-w-3xl flex-col items-center py-10 px-4 sm:items-start">
                <header className="flex flex-col gap-3 w-full items-center justify-between">
                    <Image /* Dark Mode Logo*/
                        className="hidden dark:block h-12 w-12"
                        src="/as-white.svg"
                        alt="Alchxmy logo"
                        width={15}
                        height={15}
                        priority
                    />
                    <Image /* Light Mode Logo*/
                        className="dark:hidden h-12 w-12"
                        src="/as-black.svg"
                        alt="Alchxmy logo"
                        width={15}
                        height={15}
                        priority
                    />
                    <h1 className="text-2xl font-bold">Welcome, Chris!</h1>
                </header>
                <div className="mt-8 text-sm flex flex-col gap-4 w-full">
                    <Calculator />
                </div>
            </main>
        </div>
    );
}
