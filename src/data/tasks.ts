// The home page task picker: a task, a few tools, and how to use each one.
export interface Task { slug: string; label: string; picks: [tool: string, how: string][] }

export const tasks: Task[] = [
  { slug: "study", label: "Study for an exam", picks: [
    ["notebooklm", "Add your notes and syllabus, then ask it to quiz you."],
    ["chatgpt", "Ask for a topic in simple words, then explain it back to check yourself."],
    ["claude", "Paste a long chapter and ask for the points likely to be asked."],
  ] },
  { slug: "resume", label: "Build a resume", picks: [
    ["kickresume", "Start from a template and fill in projects before skills."],
    ["teal", "Paste a job description and match your points to it."],
    ["rezi", "Check the wording against what hiring software looks for."],
    ["grammarly", "Proofread the final copy."],
  ] },
  { slug: "interview", label: "Practise for an interview", picks: [
    ["yoodli", "Answer aloud and review your pace and filler words."],
    ["chatgpt", "Ask it to interview you for one role, one question at a time."],
    ["claude", "Paste your resume and ask what an interviewer will probe."],
  ] },
  { slug: "code", label: "Write code", picks: [
    ["github-copilot", "Use suggestions in your editor, and read each one before accepting."],
    ["cursor", "Ask for a change across files, then review the diff."],
    ["claude", "Paste an error and ask for the cause before the fix."],
    ["replit-agent", "Describe a small app and run it in the browser."],
  ] },
  { slug: "slides", label: "Make a presentation", picks: [
    ["gamma", "Paste your outline and edit the slides it drafts."],
    ["canva-magic-studio", "Pick a template and generate the visuals."],
    ["chatgpt", "Ask for a slide-by-slide outline first."],
  ] },
  { slug: "video", label: "Make a video", picks: [
    ["capcut", "Cut the clip and add captions."],
    ["elevenlabs", "Turn your script into a voiceover."],
    ["runway", "Generate short shots you cannot film."],
  ] },
  { slug: "design", label: "Design a poster", picks: [
    ["canva-magic-studio", "Start from a poster template and change one thing at a time."],
    ["chatgpt", "Ask for three headline options and a background image."],
    ["gemini", "Generate an image idea to build the layout around."],
  ] },
  { slug: "research", label: "Research a topic", picks: [
    ["perplexity", "Ask a question and open the sources it lists."],
    ["consensus", "Search what published studies say."],
    ["scispace", "Upload a paper and ask about the hard parts."],
    ["notebooklm", "Put your sources in one notebook and ask across them."],
  ] },
  { slug: "email", label: "Write an email", picks: [
    ["grammarly", "Write it yourself, then fix tone and grammar."],
    ["chatgpt", "Give the reader, the reason and the ask, then shorten the draft."],
    ["quillbot", "Reword one stiff sentence."],
  ] },
];
