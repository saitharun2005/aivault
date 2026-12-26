"use client";
import { Button, PageTitle } from "@/components/ui";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <PageTitle title="This page did not load">Try again. If it keeps happening, check your connection.</PageTitle>
      <Button onClick={reset}>Try again</Button>
    </>
  );
}
