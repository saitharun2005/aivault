"use client";
import { Counter, Diff, PromptBuilder, Regex, Srt, TextTool, Tokens } from "./text";
import { ImageTool, PdfTool, VideoFrame } from "./files";
import { Calc, ColorPick, Contrast, Gradient, Hash, Palette, Password, Qr, Time, Units, Uuid } from "./misc";

const plain: Record<string, () => React.ReactNode> = {
  count: Counter, diff: Diff, regex: Regex, tokens: Tokens, prompt: PromptBuilder, srt: Srt, frame: VideoFrame,
  uuid: Uuid, hash: Hash, time: Time, color: ColorPick, gradient: Gradient, palette: Palette, contrast: Contrast, unit: Units, password: Password, qr: Qr,
};

export function Runner({ kind, option = "" }: { kind: string; option?: string }) {
  if (kind === "text") return <TextTool key={option} option={option} />;
  if (kind === "image") return <ImageTool key={option} mode={option} />;
  if (kind === "pdf") return <PdfTool key={option} mode={option} />;
  if (kind === "calc") return <Calc key={option} option={option} />;
  const Tool = plain[kind];
  return Tool ? <Tool /> : null;
}
