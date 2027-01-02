import more from "./more-tools.json";
import { checked } from "./checked";
import type { Platform, Pricing, Tool } from "@/lib/types";

// Starter catalog. Check each entry against the vendor's site before you launch,
// because pricing, platforms and features change often.
const P: Record<string, Platform> = { w: "Web", i: "Windows", m: "Mac", l: "Linux", p: "Mobile", c: "Chrome" };

type Row = [
  slug: string, name: string, description: string, website: string, pricing: Pricing,
  category: string, subcategory: string, developer: string, launched: string,
  platforms: string, api: 0 | 1, tags: string, useCases: string, pro: string, con: string,
];

const rows: Row[] = [
  ["repli", "Repli", "Sends an Instagram DM when someone comments on your post.", "https://repli.in", "Freemium", "dm-automation", "Comment to DM", "Corevia", "", "w", 0, "instagram,dm,comments", "Sending links to commenters", "Free plan with 2,000 DMs a month", "Free plan covers one post and adds a footer"],
  ["manychat", "Manychat", "Chat automation for Instagram, WhatsApp and Messenger.", "https://manychat.com", "Freemium", "dm-automation", "Chat automation", "Manychat", "", "wp", 1, "instagram,dm,chatbot", "Comment and DM flows", "Works across several channels", "Free plan covers only 25 active contacts"],
  ["linkdm", "LinkDM", "Comment-to-DM automation for Instagram.", "https://linkdm.com", "Freemium", "dm-automation", "Comment to DM", "LinkDM", "", "w", 0, "instagram,dm,comments", "Sending links from reels", "Free plan with 1,000 DMs a month", "Public comment replies need a paid plan"],
  ["superprofile", "SuperProfile AutoDM", "Auto DMs for posts and reels, inside a link-in-bio store.", "https://superprofile.bio", "Freemium", "dm-automation", "Comment to DM", "SuperProfile", "", "w", 0, "instagram,dm,link-in-bio", "Creators who also sell online", "Free auto DM on posts and reels", "Free plan allows one keyword per automation"],
  ["chatgpt", "ChatGPT", "General assistant for writing, analysis, images and code.", "https://chatgpt.com", "Freemium", "chatbots", "General assistant", "OpenAI", "2022", "wimp", 1, "chat,writing,code", "Drafting, brainstorming, data analysis", "Handles a very wide range of tasks", "Free usage is limited"],
  ["claude", "Claude", "Assistant suited to long documents, writing and coding.", "https://claude.ai", "Freemium", "chatbots", "General assistant", "Anthropic", "2023", "wimp", 1, "chat,documents,code", "Long documents, writing, code review", "Works well with long material", "Free usage is limited"],
  ["gemini", "Gemini", "Google's assistant, connected to Google apps.", "https://gemini.google.com", "Freemium", "chatbots", "General assistant", "Google", "2023", "wp", 1, "chat,google", "Research, Workspace tasks", "Fits into Google services", "Features differ by plan and region"],
  ["perplexity", "Perplexity", "Answer engine that shows the sources it used.", "https://www.perplexity.ai", "Freemium", "research", "Answer engine", "Perplexity", "2022", "wimpc", 1, "search,citations", "Quick research with sources", "Links to sources", "Sources still need checking"],
  ["notebooklm", "NotebookLM", "Ask questions about your own documents.", "https://notebooklm.google.com", "Freemium", "education", "Study assistant", "Google", "2023", "wp", 0, "notes,study", "Studying, summarising sources", "Answers stay close to your files", "Less useful without source files"],
  ["elicit", "Elicit", "Search and summarise academic papers.", "https://elicit.com", "Freemium", "research", "Literature review", "Elicit", "2021", "w", 0, "papers,science", "Literature reviews", "Built around research papers", "Narrow outside academia"],
  ["midjourney", "Midjourney", "Text-to-image generator known for stylised results.", "https://www.midjourney.com", "Paid", "image-generation", "Art", "Midjourney", "2022", "w", 0, "images,art", "Concept art, mood boards", "Distinctive visual style", "No free plan to rely on"],
  ["stable-diffusion", "Stable Diffusion", "Image models you can run on your own hardware.", "https://stability.ai", "Open source", "open-source", "Image model", "Stability AI", "2022", "wiml", 1, "images,local", "Local image generation", "Highly customisable", "Needs setup and a capable GPU"],
  ["runway", "Runway", "Generate and edit video with AI.", "https://runwayml.com", "Freemium", "video-generation", "Text to video", "Runway", "2018", "wp", 1, "video,editing", "Short films, ads", "Generation and editing together", "Credits run out quickly"],
  ["kling", "Kling", "Text and image to video generation.", "https://klingai.com", "Freemium", "video-generation", "Text to video", "Kuaishou", "2024", "wp", 1, "video,motion", "Social clips", "Strong motion", "Queues and credit limits"],
  ["capcut", "CapCut", "Video editor with captions and AI effects.", "https://www.capcut.com", "Freemium", "mobile-apps", "Video editor", "ByteDance", "2020", "wimp", 0, "video,captions,shorts", "Reels and Shorts", "Easy to learn", "Some features are paid"],
  ["github-copilot", "GitHub Copilot", "Code suggestions and chat inside your editor.", "https://github.com/features/copilot", "Freemium", "coding", "Code assistant", "GitHub", "2021", "wiml", 0, "code,ide", "Everyday programming", "Works in popular editors", "Suggestions need review"],
  ["cursor", "Cursor", "Code editor built around AI editing.", "https://cursor.com", "Freemium", "coding", "AI code editor", "Anysphere", "2023", "iml", 0, "code,editor,agent", "Multi-file changes", "Understands the whole project", "Heavy use needs a paid plan"],
  ["grammarly", "Grammarly", "Grammar, clarity and tone suggestions as you type.", "https://www.grammarly.com", "Freemium", "chrome-extensions", "Writing assistant", "Grammarly", "2009", "wimpc", 0, "writing,grammar", "Email and documents", "Works across sites", "Reads what you type to check it"],
  ["jasper", "Jasper", "Marketing content with brand voice controls.", "https://www.jasper.ai", "Paid", "marketing", "Content", "Jasper", "2021", "wc", 1, "marketing,copy", "Campaign copy", "Keeps a consistent brand voice", "Priced for teams"],
  ["quillbot", "QuillBot", "Paraphrase, summarise and check writing.", "https://quillbot.com", "Freemium", "writing", "Paraphrasing", "QuillBot", "2017", "wc", 0, "writing,summary", "Rewording drafts", "Simple to use", "Can flatten your voice"],
  ["notion-ai", "Notion AI", "Writing and search inside your Notion workspace.", "https://www.notion.com/product/ai", "Paid", "productivity", "Workspace", "Notion", "2023", "wimp", 0, "notes,docs", "Team notes and docs", "Uses your workspace content", "Only useful if you use Notion"],
  ["otter", "Otter", "Meeting transcription and summaries.", "https://otter.ai", "Freemium", "voice", "Transcription", "Otter.ai", "2018", "wpc", 0, "meetings,transcript", "Meeting notes", "Live transcripts", "Accuracy drops with noise"],
  ["elevenlabs", "ElevenLabs", "Natural text-to-speech and voice tools.", "https://elevenlabs.io", "Freemium", "voice", "Text to speech", "ElevenLabs", "2023", "wp", 1, "tts,voiceover", "Voiceovers, dubbing", "Natural sounding voices", "Character limits on plans"],
  ["suno", "Suno", "Make songs from a text description.", "https://suno.com", "Freemium", "music", "Song generation", "Suno", "2023", "wp", 0, "music,songs", "Jingles, demos", "Full songs quickly", "Commercial rights depend on plan"],
  ["zapier", "Zapier", "Connect apps and automate tasks without code.", "https://zapier.com", "Freemium", "automation", "No-code automation", "Zapier", "2011", "wc", 1, "workflow,no-code", "Moving data between apps", "Very large app library", "Costs rise with volume"],
  ["n8n", "n8n", "Workflow automation you can self-host.", "https://n8n.io", "Freemium", "automation", "Self-hosted automation", "n8n", "2019", "wiml", 1, "workflow,self-host", "Custom automations", "Source available, self-hostable", "Steeper learning curve"],
  ["muse", "Muse", "Meta's personal agent that does tasks for you. Available in the US and EU.", "https://muse.ai", "Freemium", "agents", "Personal agent", "Meta", "2026", "wimp", 0, "agent,tasks", "Errands, bookings, forms", "Has a free tier", "Not offered everywhere"],
  ["chatgpt-skydive", "ChatGPT Skydive", "Controls your computer by voice or text from the ChatGPT desktop app.", "https://chatgpt.com", "Paid", "agents", "Computer use", "OpenAI", "2026", "im", 0, "agent,voice,computer", "Working inside desktop apps", "Acts while you talk", "Paid plans, with limited weekly hours"],
  ["chatgpt-dots", "ChatGPT dots", "Always-on agents in ChatGPT for inbox, calendar and errands.", "https://chatgpt.com", "Paid", "agents", "Always-on agent", "OpenAI", "2026", "wmp", 0, "agent,tasks", "Recurring chores", "Keeps working in the background", "Needs a paid ChatGPT plan"],
  ["claude-duet", "Claude Duet", "Agent that keeps working on longer jobs while you are away.", "https://claude.ai", "Paid", "agents", "Always-on agent", "Anthropic", "2026", "wp", 0, "agent,tasks", "Long jobs and follow-ups", "Works while you are away", "Needs a paid Claude plan"],
  ["gemini-agent", "Gemini Agent", "Google's agent in the Gemini app. Free in the US, Canada, Australia and South Korea.", "https://gemini.google.com", "Free", "agents", "Personal agent", "Google", "2026", "wimp", 0, "agent,tasks,google", "Errands and morning summaries", "Free where available", "Only in some countries"],
  ["genspark", "Genspark", "Agent workspace for slides, documents, sheets and research.", "https://www.genspark.ai", "Freemium", "agents", "General agent", "Genspark", "2025", "wim", 0, "agent,slides,research", "Slides and research", "Free daily credits", "Free allowance is capped"],
  ["openclaw", "OpenClaw", "Self-hosted assistant agent you message from chat apps.", "https://openclaw.ai", "Open source", "agents", "Self-hosted agent", "OpenClaw", "2025", "iml", 1, "agent,self-hosted", "Personal automation", "Free software", "Needs setup and a model key"],
  ["hermes-agent", "Hermes Agent", "Open-source agent with memory that runs on your computer or server.", "https://github.com/NousResearch/hermes-agent", "Open source", "agents", "Self-hosted agent", "Nous Research", "2026", "iml", 1, "agent,self-hosted,memory", "Personal automation", "Free software", "Model and hosting costs are separate"],
  ["manus", "Manus", "Agent that carries out multi-step tasks. Free plan has daily credits.", "https://manus.im", "Freemium", "agents", "General agent", "Manus", "2025", "wp", 0, "agent,tasks", "Research and reports", "Works through long tasks", "Results need checking"],
  ["alphasense", "AlphaSense", "Search across filings and market research.", "https://www.alpha-sense.com", "Paid", "finance", "Market intelligence", "AlphaSense", "2011", "wp", 1, "markets,filings", "Company research", "Built for analysts", "Enterprise pricing"],
  ["ada-health", "Ada", "Symptom checker app. Not a diagnosis.", "https://ada.com", "Free", "healthcare", "Symptom checker", "Ada Health", "2016", "p", 0, "health", "Preparing for a doctor visit", "Plain-language questions", "Does not replace a clinician"],
  ["harvey", "Harvey", "Assistant for law firms and legal teams.", "https://www.harvey.ai", "Paid", "legal", "Legal assistant", "Harvey", "2022", "w", 0, "law,contracts", "Contract review, drafting", "Designed for legal work", "Sold to organisations"],
  ["ollama", "Ollama", "Run open models on your own computer.", "https://ollama.com", "Open source", "open-source", "Local models", "Ollama", "2023", "iml", 1, "local,llm,privacy", "Private, offline use", "Data stays on your machine", "Speed depends on hardware"],
  ["hugging-face", "Hugging Face", "Hub for models, datasets and demos.", "https://huggingface.co", "Freemium", "developer-tools", "Model hub", "Hugging Face", "2016", "w", 1, "models,datasets", "Finding and hosting models", "Huge open community", "Quality varies by model"],
  ["langchain", "LangChain", "Framework for building applications on language models.", "https://www.langchain.com", "Open source", "developer-tools", "Framework", "LangChain", "2022", "wiml", 1, "framework,agents", "Building AI apps", "Many integrations", "Can be more than you need"],
  ["whisper", "Whisper", "Open speech-to-text model.", "https://github.com/openai/whisper", "Open source", "open-source", "Speech model", "OpenAI", "2022", "iml", 1, "speech,transcribe", "Transcription pipelines", "Handles many languages", "Needs technical setup"],
];

const noLogin = new Set(["perplexity", "ollama", "whisper", "stable-diffusion", "langchain"]);
const openCode: Record<string, string> = {
  ollama: "https://github.com/ollama/ollama",
  whisper: "https://github.com/openai/whisper",
  langchain: "https://github.com/langchain-ai/langchain",
  n8n: "https://github.com/n8n-io/n8n",
  "stable-diffusion": "https://github.com/Stability-AI/generative-models",
};

const starter: Tool[] = rows.map(
  ([slug, name, description, website, pricing, category, subcategory, developer, launched, platforms, api, tags, useCases, pro, con]) => ({
    slug, name, description, website, pricing, category, subcategory, developer, launched, useCases,
    freeTier: pricing !== "Paid",
    platforms: [...platforms].map((k) => P[k]),
    api: api === 1,
    noLogin: noLogin.has(slug),
    github: openCode[slug],
    tags: tags.split(","),
    screenshots: [],
    tutorials: [],
    pros: [pro],
    cons: [con],
    privacy: ["ollama", "whisper", "stable-diffusion"].includes(slug) ? "Can run fully on your device" : "Cloud service: read the vendor's policy",
    languages: "See vendor documentation",
  }),
);

// Added from a community list. Names and links are in place, but pricing and
// descriptions have not been checked one by one, so each is marked "unchecked".
// Saving a tool in the admin panel overrides the entry here.
const added: Tool[] = (more as (Partial<Tool> & { slug: string })[]).map((t) => ({
  noLogin: false, platforms: [], developer: "", launched: "", screenshots: [], tutorials: [],
  privacy: "", languages: "", useCases: "", unchecked: true, ...t,
}) as Tool);

const all: Tool[] = [...starter, ...added];

export const tools: Tool[] = all.map((t) => ({ ...t, ...checked[t.slug] }));
