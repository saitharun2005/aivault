import Link from "next/link";
import { Button, PageTitle } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <PageTitle title="Page not found">The link may be old or mistyped.</PageTitle>
      <Button asChild><Link href="/tools">Browse tools</Link></Button>
    </>
  );
}
