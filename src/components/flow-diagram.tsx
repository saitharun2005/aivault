"use client";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Card } from "./ui";
import type { Workflow } from "@/lib/types";

export function FlowDiagram({ steps }: { steps: Workflow["steps"] }) {
  const [active, setActive] = useState(0);
  const step = steps[active];
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <ol className="flex flex-col items-center">
        {steps.map((s, i) => (
          <li key={s.label} className="flex w-full max-w-xs flex-col items-center">
            {i > 0 && <ArrowDown className="my-1 size-5 text-muted" aria-hidden />}
            <button onClick={() => setActive(i)} aria-pressed={i === active}
              className="glass lift w-full cursor-pointer rounded-card p-4 font-display text-lg font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white">
              {s.label}
            </button>
          </li>
        ))}
      </ol>
      <div aria-live="polite" className="md:sticky md:top-24 md:self-start">
        <MotionConfig reducedMotion="user">
        <AnimatePresence mode="wait">
          <motion.div key={active} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Card className="p-8">
              <p className="text-sm text-muted">Step {active + 1} of {steps.length}</p>
              <h2 className="mt-1 text-2xl font-semibold">{step.label}</h2>
              <p className="mt-3">{step.detail}</p>
              {step.tool && <Link href={`/tools/${step.tool}`} className="mt-4 inline-block text-link underline">Open the {step.label} listing</Link>}
            </Card>
          </motion.div>
        </AnimatePresence>
        </MotionConfig>
      </div>
    </div>
  );
}
