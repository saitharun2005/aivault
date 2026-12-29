import { FaWhatsapp } from "react-icons/fa6";
import { Button } from "./ui";
import { whatsappUrl } from "@/lib/utils";

export function WhatsAppShare({ text, path }: { text: string; path: string }) {
  return (
    <Button variant="outline" asChild>
      <a href={whatsappUrl(text, path)} target="_blank" rel="noopener noreferrer"><FaWhatsapp className="size-4" aria-hidden /> Send on WhatsApp</a>
    </Button>
  );
}
