import Link from "next/link";
import { Bot, Briefcase, Code, Coins, FolderOpen, GraduationCap, HeartPulse, Image as ImageIcon, Megaphone, MessageCircle, Mic, Music, PenLine, Puzzle, Repeat, Scale, Search, Smartphone, Terminal, Video, Zap, Clock } from "lucide-react";
import { SaveButton } from "./actions";
import { CoverArt } from "./cover-art";
import { ToolIcon } from "./tool-icon";
import { Badge, Card } from "./ui";
import type { Category, Collection, Prompt, Tool, Workflow } from "@/lib/types";


const icons: Record<string, typeof Bot> = {
  chat: MessageCircle, image: ImageIcon, video: Video, code: Code, pen: PenLine, zap: Zap, search: Search, school: GraduationCap,
  mic: Mic, music: Music, repeat: Repeat, bot: Bot, megaphone: Megaphone, coins: Coins, health: HeartPulse, scale: Scale,
  open: FolderOpen, terminal: Terminal, phone: Smartphone, puzzle: Puzzle,
};

export { ToolCard } from "./tool-card";
export { ToolIcon };

/** Ranked row, like a store chart. */
export function ToolRow({ tool, rank, note }: { tool: Tool; rank: number; note?: string }) {
  return (
    <li className="relative flex items-center gap-4 rounded-card p-3 transition-colors duration-300 hover:bg-primary/8">
      <span className="w-6 text-right font-display text-lg font-semibold text-muted">{rank}</span>
      <ToolIcon tool={tool} className="size-12 text-base" />
      <div className="min-w-0 flex-1">
        <Link href={`/tools/${tool.slug}`} className="font-semibold after:absolute after:inset-0">{tool.name}</Link>
        <p className="truncate text-sm text-muted">{note ?? tool.description}</p>
      </div>
      <div className="relative z-10"><SaveButton type="tool" slug={tool.slug} name={tool.name} compact /></div>
    </li>
  );
}

export const Grid = ({ children }: { children: React.ReactNode }) => <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>;

export function CategoryTile({ category, count }: { category: Category; count: number }) {
  const Icon = icons[category.icon] ?? Briefcase;
  return (
    <Link href={`/categories/${category.slug}`} className="glass lift flex items-center gap-3 rounded-card p-4">
      <Icon className="size-6 shrink-0 text-link" aria-hidden />
      <span className="min-w-0">
        <span className="block truncate font-medium">{category.name}</span>
        <span className="block text-xs text-muted">{count} {count === 1 ? "tool" : "tools"}</span>
      </span>
    </Link>
  );
}

export function PromptCard({ prompt }: { prompt: Prompt }) {
  return (
    <Card className="lift relative flex flex-col gap-3">
      <h3 className="text-lg font-semibold"><Link href={`/prompts/${prompt.slug}`} className="after:absolute after:inset-0">{prompt.title}</Link></h3>
      <p className="flex-1 text-sm text-muted">{prompt.preview}</p>
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{prompt.difficulty}</Badge>
        <Badge><Clock className="mr-1 size-3" aria-hidden />{prompt.minutes} min</Badge>
      </div>
    </Card>
  );
}

export function CollectionCard({ collection, tools }: { collection: Collection; tools: Tool[] }) {
  return (
    <Card className="lift relative overflow-hidden">
      <CoverArt name={collection.title} className="-mx-5 -mt-5 h-24 w-[calc(100%+2.5rem)] max-w-none" />
      <div className="relative -mt-5 flex -space-x-3">
        {collection.tools.slice(0, 4).map((slug) => {
          const tool = tools.find((t) => t.slug === slug);
          return tool ? <ToolIcon key={slug} tool={tool} className="size-11 border-2 border-solid text-sm" /> : null;
        })}
      </div>
      <h3 className="mt-4 text-lg font-semibold"><Link href={`/collections/${collection.slug}`} className="after:absolute after:inset-0">{collection.title}</Link></h3>
      <p className="mt-1 text-sm text-muted">{collection.summary}</p>
    </Card>
  );
}

export function WorkflowCard({ workflow }: { workflow: Workflow }) {
  return (
    <Card className="lift relative">
      <h3 className="text-lg font-semibold"><Link href={`/workflows/${workflow.slug}`} className="after:absolute after:inset-0">{workflow.title}</Link></h3>
      <p className="mt-1 text-sm text-muted">{workflow.summary}</p>
      <ol className="mt-4 flex flex-wrap gap-1.5">
        {workflow.steps.map((s) => <li key={s.label}><Badge>{s.label}</Badge></li>)}
      </ol>
    </Card>
  );
}
