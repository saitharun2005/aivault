import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CopyButton } from "@/components/actions";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Instagram comment-to-DM setup, step by step", description: "Send your link automatically when someone comments, using Repli's free plan.", alternates: { canonical: "/guides/dm-automation" } };

type Step = { title: string; text: string; shot?: [string, number, number] };
const steps: Step[] = [
  { title: "Switch to a professional account", text: "In Instagram settings, change your account type to Creator or Business. A personal account cannot do this." },
  { title: "Sign up and connect Instagram", text: "Create an account on repli.in, choose Connect Instagram and approve access on Instagram's own screen. Check that the username shown is yours." },
  { title: "Start a new automation", text: "On the Repli dashboard, choose New automation and the comment-to-DM flow.", shot: ["new", 890, 585] },
  { title: "Select your post", text: "Pick the reel or post to watch. On the free plan you can select one post.", shot: ["post", 839, 402] },
  { title: "Choose who gets a reply", text: "For a keyword, turn Reply to All off and set a short word such as GUIDE. With Reply to All on, every comment gets the message.", shot: ["reply", 839, 261] },
  { title: "Write the message and save", text: "Say thanks and add your link, for example as a button. If it is an affiliate link, say so in the message. Save and check the automation is on." },
  { title: "Test from a second account", text: "Comment from another account. The message may arrive in message requests. Open the link, then check Activity on the dashboard.", shot: ["result", 428, 212] },
];
const templates = [
  ["Caption line", "Comment GUIDE and I will send you the link in your DM."],
  ["DM message", "Thanks for commenting! Here is the link you asked for. Tap the button below."],
  ["Public reply", "Sent! Please check your message requests too."],
];

export default function DmGuide() {
  return (
    <div className="max-w-3xl">
      <PageTitle title="Send a DM when someone comments">Seven steps with Repli. Free to start, no coding.</PageTitle>
      <ol className="space-y-5">
        {steps.map((s, i) => (
          <li key={s.title} className="rounded-card border border-line bg-solid p-5">
            <h2 className="flex items-center gap-3 text-xl font-semibold"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-white">{i + 1}</span>{s.title}</h2>
            <p className="mt-2 text-muted">{s.text}</p>
            {s.shot && <Image src={`/guides/dm/${s.shot[0]}.png`} width={s.shot[1]} height={s.shot[2]} alt={`Screen for: ${s.title}`} className="mt-4 h-auto w-full max-w-xl rounded-xl border border-line" />}
          </li>
        ))}
      </ol>

      <h2 className="type-section mt-12 mb-3">Copy these</h2>
      <ul className="space-y-3">
        {templates.map(([label, text]) => (
          <li key={label} className="flex flex-wrap items-center gap-3 rounded-card border border-line bg-solid p-4">
            <span className="min-w-0 flex-1"><b className="block">{label}</b><span className="text-muted">{text}</span></span><CopyButton text={text} />
          </li>
        ))}
      </ul>

      <h2 className="type-section mt-12 mb-3">Know the rules</h2>
      <ul className="list-disc space-y-1 pl-6">
        <li>Instagram allows one private reply to a comment, within 7 days. See <a className="text-link underline" href="https://developers.facebook.com/docs/instagram-platform/private-replies/">Meta&apos;s documentation</a>.</li>
        <li>You can send more only after the person replies, and then within 24 hours.</li>
        <li>On 2 January 2027, Repli&apos;s free plan listed one active automation on one post, 2,000 written DMs a month (up to 100 a day) and a footer on messages. Check the current plan.</li>
        <li>Never give your Instagram password to a bot. Use Instagram&apos;s official login screen.</li>
      </ul>
      <p className="mt-8"><Link href="/categories/dm-automation" className="font-semibold text-link underline">Compare DM automation tools</Link></p>
    </div>
  );
}
