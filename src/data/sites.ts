// Useful websites that are not AI tools. Add or change them in Admin -> Sites.
export interface Site { slug: string; name: string; url: string; group: string; description: string }

const rows: [string, string, string, string][] = [
  ["Learn", "NPTEL", "https://nptel.ac.in", "Video courses from IITs and IISc"],
  ["Learn", "SWAYAM", "https://swayam.gov.in", "Online courses from the Government of India"],
  ["Learn", "freeCodeCamp", "https://www.freecodecamp.org", "Learn web development by building projects"],
  ["Learn", "Khan Academy", "https://www.khanacademy.org", "Maths and science lessons with practice"],
  ["Learn", "MDN Web Docs", "https://developer.mozilla.org", "Reference for HTML, CSS and JavaScript"],
  ["Learn", "roadmap.sh", "https://roadmap.sh", "Step-by-step paths for developer roles"],
  ["Practise", "LeetCode", "https://leetcode.com", "Coding questions asked in interviews"],
  ["Practise", "HackerRank", "https://www.hackerrank.com", "Coding practice and skill tests"],
  ["Practise", "GeeksforGeeks", "https://www.geeksforgeeks.org", "Explanations and interview preparation"],
  ["Practise", "Kaggle", "https://www.kaggle.com", "Datasets and data science competitions"],
  ["Jobs", "Internshala", "https://internshala.com", "Internships and fresher jobs"],
  ["Jobs", "Unstop", "https://unstop.com", "Hackathons, contests and campus hiring"],
  ["Jobs", "National Career Service", "https://www.ncs.gov.in", "Government job portal"],
  ["Jobs", "LinkedIn", "https://www.linkedin.com/jobs", "Job search and professional profile"],
  ["Student offers", "GitHub Student Pack", "https://education.github.com/pack", "Developer tools for verified students"],
  ["Student offers", "Canva for Education", "https://www.canva.com/education", "Canva for eligible students and teachers"],
  ["Build", "GitHub", "https://github.com", "Store and share your code"],
  ["Build", "Vercel", "https://vercel.com", "Put a website online"],
  ["Build", "DevDocs", "https://devdocs.io", "Many code references in one place"],
  ["Build", "Excalidraw", "https://excalidraw.com", "Quick diagrams that look hand drawn"],
  ["Files and design", "Photopea", "https://www.photopea.com", "Photo editor in the browser"],
  ["Files and design", "TinyPNG", "https://tinypng.com", "Make images smaller"],
  ["Files and design", "iLovePDF", "https://www.ilovepdf.com", "Merge, split and compress PDFs"],
  ["Files and design", "Unsplash", "https://unsplash.com", "Photos you can use in projects"],
  ["Files and design", "Google Fonts", "https://fonts.google.com", "Free fonts for design and web"],
  ["Files and design", "Overleaf", "https://www.overleaf.com", "Write project reports in LaTeX"],
];

export const sites: Site[] = rows.map(([group, name, url, description]) => ({
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, url, group, description,
}));
