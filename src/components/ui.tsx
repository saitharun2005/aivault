// Small shadcn-style building blocks shared by every page.
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import { cn } from "@/lib/utils";

const button = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
  {
    variants: {
      variant: {
        primary: "bg-primary text-white hover:shadow-[0_8px_24px_-6px_var(--primary)] hover:scale-[1.03]",
        soft: "bg-primary/10 text-link hover:bg-primary/20",
        ghost: "hover:bg-primary/10",
        outline: "border border-line bg-solid hover:border-primary",
        glass: "glass hover:border-primary",
        gradient: "bg-gradient-to-r from-primary to-violet-600 text-white hover:brightness-110",
      },
      size: { sm: "h-8 px-3 text-sm", md: "h-10 px-5 text-sm", lg: "h-12 px-7", icon: "size-10" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export function Button({ className, variant, size, asChild, ...props }:
  React.ComponentProps<"button"> & VariantProps<typeof button> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(button({ variant, size }), className)} {...props} />;
}

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("glass rounded-card p-5", className)} {...props} />;
}

export function Badge({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("badge inline-flex items-center rounded-full border border-line px-2.5 py-0.5 text-xs text-muted", className)} {...props} />;
}

export function Section({ title, href, children }: { title: string; href?: string; children: React.ReactNode }) {
  return (
    <section className="reveal mt-20">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="type-section">{title}</h2>
        {href && <Link href={href} className="text-sm font-medium text-link hover:underline">See all<span className="sr-only"> {title}</span></Link>}
      </div>
      {children}
    </section>
  );
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="pt-8 pb-8">
      <h1 className="type-page">{title}</h1>
      {children && <p className="mt-2 max-w-2xl text-muted">{children}</p>}
    </header>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-card border border-dashed border-line p-8 text-center text-muted">{children}</div>;
}
