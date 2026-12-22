import Link from "next/link";

const links = [
  ["/gym", "Зал"],
  ["/gym/log", "Журнал"],
  ["/gym/payments", "Оплати"],
  ["/gym/summary", "Підсумки"],
] as const;

export default function GymLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <nav className="fixed inset-x-0 bottom-0 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] dark:border-neutral-800 dark:bg-neutral-900">
        <div className="mx-auto flex max-w-md">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="flex-1 py-4 text-center text-sm">{label}</Link>
          ))}
        </div>
      </nav>
    </>
  );
}
