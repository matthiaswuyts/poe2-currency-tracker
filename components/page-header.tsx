import Link from "next/link";
import { Filters } from "@/components/filters";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  intro: string;
  page: "prices" | "flips";
  leagues: { id: string; name: string }[];
  league: string;
  type?: string;
  categories?: Record<string, string>;
};

export function PageHeader({ title, intro, page, leagues, league, type, categories }: Props) {
  const tabs = [
    { id: "prices", href: "/", label: "Prices" },
    { id: "flips", href: "/flips", label: "Best flips" },
  ];
  return (
    <header className="space-y-6">
      <nav className="flex gap-6 border-b" aria-label="Main">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={league ? { pathname: t.href, query: { league } } : t.href}
            aria-current={t.id === page ? "page" : undefined}
            className={cn(
              "-mb-px flex h-11 items-center border-b-2 border-transparent font-medium text-muted-foreground hover:text-foreground",
              t.id === page && "border-foreground text-foreground",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <h1 className="text-2xl font-semibold tracking-tight lg:text-3xl">{title}</h1>
          <p className="mt-1 text-muted-foreground">{intro}</p>
        </div>
        {leagues.length > 0 && (
          <Filters path={page === "prices" ? "/" : "/flips"} leagues={leagues} league={league} type={type} categories={categories} />
        )}
      </div>
    </header>
  );
}
