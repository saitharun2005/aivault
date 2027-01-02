// Free tools that run entirely in the visitor's browser. To add one: add a row here
// and handle its "kind" in components/utilities/runner.tsx.
export const utilityCategories = [
  { slug: "text", name: "Text", blurb: "Count, clean and change text" },
  { slug: "creator", name: "Creator", blurb: "Captions, sizes and styled text for social posts" },
  { slug: "images", name: "Images", blurb: "Shrink, resize and convert pictures" },
  { slug: "pdf", name: "PDF", blurb: "Join, split and make PDF files" },
  { slug: "developer", name: "Developer", blurb: "Format, encode and test" },
  { slug: "design", name: "Design", blurb: "Colours, gradients and contrast" },
  { slug: "student", name: "Student", blurb: "Calculators and everyday helpers" },
  { slug: "ai-helpers", name: "AI helpers", blurb: "Small tools for working with AI" },
] as const;

export type UtilityCategory = (typeof utilityCategories)[number]["slug"];
export interface Utility { slug: string; name: string; category: UtilityCategory; description: string; kind: string; option?: string }

type Row = [string, string, UtilityCategory, string, string, string?];
const rows: Row[] = [
  ["word-counter", "Word counter", "text", "Words, characters, sentences and reading time as you type.", "count"],
  ["text-cleaner", "Text cleaner", "text", "Trim spaces and remove blank or repeated lines.", "text", "clean"],
  ["remove-duplicate-lines", "Remove duplicate lines", "text", "Keep only the first copy of each line.", "text", "dedupe"],
  ["sort-lines", "Sort lines", "text", "Put lines in A to Z order.", "text", "sort"],
  ["reverse-lines", "Reverse lines", "text", "Flip the order of your lines.", "text", "reverse"],
  ["case-upper", "UPPERCASE converter", "text", "Turn text into capital letters.", "text", "upper"],
  ["case-lower", "lowercase converter", "text", "Turn text into small letters.", "text", "lower"],
  ["title-case", "Title Case converter", "text", "Capitalise the first letter of each word.", "text", "title"],
  ["sentence-case", "Sentence case converter", "text", "Capitalise the start of each sentence.", "text", "sentence"],
  ["slug-generator", "Slug generator", "text", "Turn a title into a clean web address.", "text", "slug"],
  ["extract-links", "Extract links", "text", "Pull every web link out of a block of text.", "text", "urls"],
  ["extract-emails", "Extract emails", "text", "Find the email addresses in your text.", "text", "emails"],
  ["text-diff", "Compare two texts", "text", "See which lines were added or removed.", "diff"],

  ["caption-formatter", "Caption line breaks", "creator", "Keep blank lines in an Instagram caption.", "text", "caption"],
  ["extract-hashtags", "Extract hashtags", "creator", "Collect the hashtags from any caption.", "text", "hashtags"],
  ["bold-text", "Bold text", "creator", "Bold letters you can paste into a bio or caption.", "text", "bold"],
  ["italic-text", "Italic text", "creator", "Slanted letters you can paste into a bio or caption.", "text", "italic"],
  ["cursive-text", "Cursive text", "creator", "Handwriting style letters for bios.", "text", "cursive"],
  ["social-image-resizer", "Social image resizer", "creator", "Crop a picture to Instagram, YouTube or LinkedIn sizes.", "image", "social"],
  ["video-frame", "Video frame grabber", "creator", "Save any frame of a video as a thumbnail.", "frame"],

  ["image-compressor", "Image compressor", "images", "Make a photo smaller with a quality slider.", "image", "compress"],
  ["image-converter", "Image converter", "images", "Change between JPG, PNG and WebP.", "image", "convert"],
  ["image-resizer", "Image resizer", "images", "Set a new width and keep the shape.", "image", "resize"],
  ["remove-photo-data", "Remove photo data", "images", "Save a copy without camera and location details.", "image", "strip"],

  ["images-to-pdf", "Images to PDF", "pdf", "Put photos or scans into one PDF.", "pdf", "images"],
  ["merge-pdf", "Merge PDF", "pdf", "Join several PDF files into one.", "pdf", "merge"],
  ["split-pdf", "Extract PDF pages", "pdf", "Keep only the pages you pick.", "pdf", "split"],
  ["rotate-pdf", "Rotate PDF", "pdf", "Turn every page by 90, 180 or 270 degrees.", "pdf", "rotate"],

  ["json-formatter", "JSON formatter", "developer", "Check and neatly indent JSON.", "text", "json"],
  ["json-minify", "JSON minifier", "developer", "Remove the spaces from JSON.", "text", "jsonmin"],
  ["base64-encode", "Base64 encode", "developer", "Encode text as Base64.", "text", "b64e"],
  ["base64-decode", "Base64 decode", "developer", "Read Base64 back as text.", "text", "b64d"],
  ["url-encode", "URL encode", "developer", "Make text safe to put in a link.", "text", "urle"],
  ["url-decode", "URL decode", "developer", "Read an encoded link.", "text", "urld"],
  ["jwt-decoder", "JWT decoder", "developer", "Read the contents of a token. It does not verify it.", "text", "jwt"],
  ["regex-tester", "Regex tester", "developer", "Try a pattern and see the matches.", "regex"],
  ["uuid-generator", "UUID generator", "developer", "Make random unique IDs.", "uuid"],
  ["hash-generator", "Hash generator", "developer", "SHA-1, SHA-256 and SHA-512 of any text.", "hash"],
  ["timestamp-converter", "Timestamp converter", "developer", "Change Unix time to a date and back.", "time"],

  ["color-picker", "Colour picker", "design", "Pick a colour and copy HEX, RGB or HSL.", "color"],
  ["gradient-generator", "Gradient generator", "design", "Build a two-colour gradient and copy the CSS.", "gradient"],
  ["palette-generator", "Palette generator", "design", "Get five shades from one colour.", "palette"],
  ["contrast-checker", "Contrast checker", "design", "Check that text is readable on a background.", "contrast"],

  ["cgpa-calculator", "CGPA to percentage", "student", "Convert CGPA with your college's multiplier.", "calc", "cgpa"],
  ["percentage-calculator", "Percentage calculator", "student", "Marks scored out of total, as a percentage.", "calc", "percent"],
  ["attendance-calculator", "Attendance calculator", "student", "How many classes you need, or can miss.", "calc", "attendance"],
  ["emi-calculator", "EMI calculator", "student", "Monthly payment for a loan or a phone.", "calc", "emi"],
  ["age-calculator", "Age calculator", "student", "Exact age from a date of birth.", "calc", "age"],
  ["unit-converter", "Unit converter", "student", "Length, weight and temperature.", "unit"],
  ["password-generator", "Password generator", "student", "Strong random passwords made on your device.", "password"],
  ["qr-code", "QR code maker", "student", "Turn a link or text into a QR code image.", "qr"],

  ["token-estimator", "Token estimator", "ai-helpers", "Roughly how long your prompt is for an AI model.", "tokens"],
  ["prompt-builder", "Prompt builder", "ai-helpers", "Fill four boxes and get a clear prompt.", "prompt"],
  ["subtitle-shifter", "Subtitle time shifter", "ai-helpers", "Move all SRT subtitle timings earlier or later.", "srt"],
  ["text-redactor", "Redact before you paste", "ai-helpers", "Hide emails and long numbers before sharing with a chatbot.", "text", "redact"],
];

export const utilities: Utility[] = rows.map(([slug, name, category, description, kind, option]) => ({ slug, name, category, description, kind, option }));
export const quickActions = ["word-counter", "image-compressor", "social-image-resizer", "images-to-pdf", "merge-pdf", "json-formatter", "qr-code", "password-generator", "cgpa-calculator", "caption-formatter", "video-frame", "text-redactor"];
export const utilityBySlug = (slug: string) => utilities.find((u) => u.slug === slug);
