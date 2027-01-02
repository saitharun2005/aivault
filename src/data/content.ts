import type { Collection, Prompt, Workflow } from "@/lib/types";

const p = (
  slug: string, title: string, category: string, tool: string, difficulty: Prompt["difficulty"],
  minutes: number, tags: string, preview: string, prompt: string,
): Prompt => ({ slug, title, category, tool, difficulty, minutes, preview, prompt, tags: tags.split(","), author: "AIVault team", language: "English" });

export const prompts: Prompt[] = [
  p("code-reviewer", "Review my code like a senior engineer", "coding", "claude", "Beginner", 5, "code,review", "A prioritised list of bugs and fixes.",
    "Review the code below. List problems in order of severity: bugs first, then security, then readability. For each one, show the fix and explain it in one or two simple sentences.\n\nCode:\n[PASTE CODE]"),
  p("explain-simply", "Explain any topic in layers", "education", "chatgpt", "Beginner", 3, "learning,study", "One idea explained three ways.",
    "Explain [TOPIC] three times: first to a 12-year-old, then to a college student, then to a working professional. End with three questions that test whether I understood it."),
  p("cold-email", "Short outreach email", "marketing", "claude", "Beginner", 5, "email,sales", "A 90-word email with one clear ask.",
    "Write an email under 90 words to [ROLE] at [COMPANY]. I offer [SERVICE]. Open with something specific about their business: [DETAIL]. Ask for one small next step. No hype words."),
  p("shorts-script", "45-second video script", "writing", "chatgpt", "Intermediate", 10, "youtube,shorts", "Hook, three beats and a closing line.",
    "Write a 45-second vertical video script about [TOPIC] for [AUDIENCE]. Start with a surprising but true fact, give three short beats with a visual note for each, and finish with a question. Flag any claim I should verify."),
  p("image-product", "Product photo direction", "image-generation", "midjourney", "Intermediate", 5, "product,photo", "A studio-style product shot.",
    "[PRODUCT] on a [SURFACE], soft window light from the left, shallow depth of field, muted [COLOUR] backdrop, 85mm lens look, no text"),
  p("research-brief", "Research brief with sources", "research", "perplexity", "Intermediate", 10, "research,sources", "Findings, disagreements and open questions.",
    "Research [QUESTION]. Give the main findings, where sources disagree, and what is still unknown. Cite a source for every factual claim and prefer primary sources."),
  p("sql-helper", "Turn a question into SQL", "coding", "chatgpt", "Advanced", 8, "sql,data", "A query plus an explanation.",
    "My tables are:\n[SCHEMA]\nWrite a query for: [QUESTION]. State any assumption you make, then explain the query line by line."),
  p("meeting-actions", "Meeting notes to action list", "productivity", "claude", "Beginner", 4, "meetings,tasks", "Owners, tasks and dates.",
    "From the transcript below, list decisions, then action items with owner and due date. Mark anything unclear as 'needs confirmation' instead of guessing.\n\n[TRANSCRIPT]"),
];

export const workflows: Workflow[] = [
  { slug: "idea-to-youtube", title: "Idea to YouTube video", summary: "Turn one idea into a published short video.", steps: [
    { label: "Idea", detail: "Write one sentence: who it is for and what they learn." },
    { label: "ChatGPT", tool: "chatgpt", detail: "Draft five hooks and an outline." },
    { label: "Claude", tool: "claude", detail: "Tighten the script and flag claims to verify." },
    { label: "Kling", tool: "kling", detail: "Generate the visual clips." },
    { label: "CapCut", tool: "capcut", detail: "Edit, caption and export." },
    { label: "YouTube", detail: "Publish with a clear title and description." },
  ] },
  { slug: "research-to-report", title: "Research to report", summary: "Go from a question to a checked write-up.", steps: [
    { label: "Question", detail: "State the decision the report should support." },
    { label: "Perplexity", tool: "perplexity", detail: "Collect sources." },
    { label: "NotebookLM", tool: "notebooklm", detail: "Question the sources you saved." },
    { label: "Claude", tool: "claude", detail: "Draft the report, then check each citation." },
  ] },
  { slug: "ship-a-feature", title: "Ship a small feature", summary: "Plan, build and review with AI help.", steps: [
    { label: "Spec", detail: "Describe the behaviour and edge cases." },
    { label: "Cursor", tool: "cursor", detail: "Make the change across files." },
    { label: "Copilot", tool: "github-copilot", detail: "Fill in tests." },
    { label: "Review", tool: "claude", detail: "Ask for a severity-ranked review." },
  ] },
];

export const collections: Collection[] = [
  { slug: "ai-photo-trends", title: "AI photo trends kit", summary: "Make the art-style and figurine pictures you see on social media.", tools: ["gemini", "chatgpt", "leonardo-ai", "ideogram", "adobe-firefly"] },
  { slug: "reels-shorts", title: "Reels and Shorts kit", summary: "Cut, caption and voice short videos.", tools: ["capcut", "opusclip", "invideo-ai", "descript", "elevenlabs"] },
  { slug: "faceless-videos", title: "Faceless video kit", summary: "Script, voice and visuals without showing your face.", tools: ["chatgpt", "elevenlabs", "invideo-ai", "kling", "capcut"] },
  { slug: "free-chatbots", title: "Chatbots you can try free", summary: "Compare answers before you pick one.", tools: ["chatgpt", "claude", "gemini", "microsoft-copilot", "deepseek", "meta-ai"] },
  { slug: "ai-agents", title: "AI agents that do the task", summary: "Hand over a job instead of asking a question.", tools: ["manus", "muse", "genspark", "gemini-agent", "chatgpt-dots", "claude-duet", "openclaw", "hermes-agent"] },
  { slug: "build-without-code", title: "Build an app by describing it", summary: "Turn an idea into a working first version.", tools: ["lovable", "bolt-new", "v0-by-vercel", "replit-agent"] },
  { slug: "free-image-tools", title: "Open source image kit", summary: "Generate and fix pictures on your own computer.", tools: ["comfyui", "flux", "fooocus", "upscayl", "rembg"] },
  { slug: "automate-work", title: "Automate repeat work", summary: "Connect apps so tasks run by themselves.", tools: ["n8n", "zapier", "make-com", "dify"] },
  { slug: "make-music", title: "Make music", summary: "Songs, background tracks and stems.", tools: ["suno", "udio", "audiocraft-musicgen", "demucs"] },
  { slug: "instagram-dm-kit", title: "Instagram DM automation kit", summary: "Send your link automatically when people comment.", tools: ["repli", "linkdm", "superprofile", "manychat"] },
  { slug: "exam-prep", title: "Exam prep kit", summary: "Turn notes into explanations and practice questions.", tools: ["notebooklm", "chatgpt", "claude", "perplexity"] },
  { slug: "resume-interview", title: "Resume and interview kit", summary: "Write the resume, then practise saying it.", tools: ["kickresume", "teal", "rezi", "yoodli", "grammarly"] },
  { slug: "final-year-project", title: "Final-year project kit", summary: "Read papers, plan the work and build it.", tools: ["perplexity", "consensus", "scispace", "github-copilot", "cursor"] },
  { slug: "office-writing", title: "Office writing kit", summary: "Emails, notes and slides for your first job.", tools: ["grammarly", "chatgpt", "gemini", "gamma", "otter"] },
  { slug: "coding-starter", title: "Coding kit", summary: "Write, debug and ship your first projects.", tools: ["github-copilot", "cursor", "claude", "replit-agent", "v0-by-vercel"] },
  { slug: "student-kit", title: "Student kit", summary: "Study, research and write with less friction.", tools: ["notebooklm", "perplexity", "quillbot", "chatgpt"] },
  { slug: "creator-studio", title: "Creator studio", summary: "Script, voice, visuals and editing.", tools: ["claude", "elevenlabs", "kling", "capcut", "suno"] },
  { slug: "developer-desk", title: "Developer desk", summary: "Daily tools for building software.", tools: ["cursor", "github-copilot", "ollama", "hugging-face", "langchain"] },
  { slug: "run-it-locally", title: "Run it locally", summary: "Keep your data on your own machine.", tools: ["ollama", "whisper", "stable-diffusion", "n8n"] },
];

// Official news pages. Linking to the source avoids publishing second-hand claims.
export const newsSources = [
  { slug: "openai-news", name: "OpenAI news", url: "https://openai.com/news/" },
  { slug: "anthropic-news", name: "Anthropic news", url: "https://www.anthropic.com/news" },
  { slug: "google-ai-blog", name: "Google AI blog", url: "https://blog.google/technology/ai/" },
  { slug: "hugging-face-blog", name: "Hugging Face blog", url: "https://huggingface.co/blog" },
];
