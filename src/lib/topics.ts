// Each blog topic has its own colour (all dark enough for white text).
const colours: Record<string, string> = {
  Prompting: "#4338ca",
  Students: "#0f766e",
  Safety: "#9f1239",
  Creators: "#7e22ce",
  Buying: "#92400e",
  Story: "#1e40af",
};
export const topicName = (topic?: string) => topic?.trim() || "Notes";
export const topicColour = (topic?: string) => colours[topicName(topic)] ?? "#1e3a8a";
