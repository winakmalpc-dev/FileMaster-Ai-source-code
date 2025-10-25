"use client";

import { useDropzone, type DropzoneOptions } from "react-dropzone";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileDropzoneProps extends DropzoneOptions {
  onFilesAdded: (files: File[]) => void;
  className?: string;
  label?: string;
}

export function FileDropzone({
  onFilesAdded,
  className,
  label,
  ...dropzoneOptions
}: FileDropzoneProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    ...dropzoneOptions,
    onDrop: (acceptedFiles) => {
      onFilesAdded(acceptedFiles);
    },
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center transition-colors duration-300",
        isDragActive ? "border-primary bg-primary/10" : "hover:bg-accent/50",
        className
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-4 text-muted-foreground">
        <UploadCloud className="h-16 w-16" />
        <p className="text-lg font-semibold">
          {isDragActive
            ? "Drop the files here..."
            : label || "Drag & drop files here, or click to select"}
        </p>
        <p className="text-sm">
          Your files are processed locally and never leave your browser.
        </p>
      </div>
    </div>
  );
}
