import { Image, Scan, FileText, Sparkles, Files } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Tool = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

export const toolConfig: Tool[] = [
  {
    title: "Image Resizer",
    description: "Resize, crop, and adjust quality for standard images.",
    href: "/image-resizer",
    icon: Image,
  },
  {
    title: "PAN Card Resizer",
    description: "Quickly resize photos and signatures to official specs.",
    href: "/pan-resizer",
    icon: Scan,
  },
  {
    title: "PDF Compressor",
    description: "Reduce the file size of your PDF documents locally.",
    href: "/pdf-compressor",
    icon: FileText,
  },
  {
    title: "PDF to Image",
    description: "Convert each page of a PDF into a high-quality image.",
    href: "/pdf-to-image",
    icon: Files,
  },
  {
    title: "File Optimizer",
    description: "Get AI insights on lossless file compression.",
    href: "/file-optimizer",
    icon: Sparkles,
  },
];
