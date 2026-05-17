import { Link, useLocation } from "wouter";
import { Briefcase, History, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center mx-auto px-4 md:px-6">
          <div className="mr-4 hidden md:flex">
            <Link href="/" className="mr-6 flex items-center space-x-2">
              <div className="bg-primary/10 p-1.5 rounded-md">
                <Briefcase className="h-5 w-5 text-primary" />
              </div>
              <span className="hidden font-bold sm:inline-block">
                Resume Analyzer
              </span>
            </Link>
            <nav className="flex items-center space-x-6 text-sm font-medium">
              <Link
                href="/"
                className={`transition-colors hover:text-foreground/80 ${
                  location === "/" ? "text-foreground" : "text-foreground/60"
                }`}
              >
                Analyze
              </Link>
              <Link
                href="/history"
                className={`transition-colors hover:text-foreground/80 ${
                  location.startsWith("/history") ? "text-foreground" : "text-foreground/60"
                }`}
              >
                History
              </Link>
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
