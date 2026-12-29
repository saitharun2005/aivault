// Free plans confirmed on the maker's own site. Change the date only after
// opening the source link again. Admins can also set these fields per tool.
const on = "2026-12-29";
const c = (freeNote: string, checkSource: string) => ({ checkedOn: on, freeNote, checkSource });

export const checked: Record<string, { checkedOn: string; freeNote: string; checkSource: string }> = {
  chatgpt: c("Unlimited everyday text chats. Files, images and voice have their own limits.", "https://help.openai.com/en/articles/9275245"),
  claude: c("Free plan with a usage limit that resets every five hours.", "https://support.claude.com/en/articles/8602283-about-free-claude-usage"),
  notebooklm: c("100 notebooks, 50 sources each, 50 chat questions and 3 audio overviews a day.", "https://support.google.com/notebooklm/answer/16269187"),
  gamma: c("Free plan makes up to 10 slides per prompt.", "https://gamma.app/pricing"),
  "github-copilot": c("Free plan includes 2,000 code completions a month. A student plan exists; check that sign-ups are open.", "https://docs.github.com/en/copilot/concepts/billing/individual-plans"),
  cursor: c("Free plan with limited AI usage.", "https://cursor.com/help/account-and-billing/pricing"),
  "canva-magic-studio": c("Free plan with a limited monthly AI allowance.", "https://www.canva.com/pricing"),
  grammarly: c("Free plan covers spelling and grammar, with 100 AI prompts.", "https://www.grammarly.com/business/plans"),
  kickresume: c("Free with the free design options. Verified students can get 6 months of Premium.", "https://www.kickresume.com/en/help-center/alternative-to-rezi/"),
  consensus: c("Has a free tier. Limits on deeper searches can change.", "https://consensus.app/.well-known/pricing.md"),
  yoodli: c("Individuals can start free. Practice sessions on the free plan are limited.", "https://yoodli.ai/pricing"),
};
