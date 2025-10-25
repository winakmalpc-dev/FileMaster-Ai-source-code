"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useUserPreferences } from "@/lib/store";
import { FileDropzone } from "@/components/file-dropzone";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Download, X } from "lucide-react";
import Image from "next/image";
import { formatBytes } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Preset = {
  name: string;
  width: number; // in cm
  height: number; // in cm
  dpi: number;
};

const presets: Preset[] = [
  { name: "Photo", width: 2.5, height: 3.5, dpi: 200 },
  { name: "Signature", width: 4.5, height: 2, dpi: 200 },
];

const cmToPx = (cm: number, dpi: number) => (cm / 2.54) * dpi;

type ProcessedImage = {
  dataUrl: string;
  name: string;
  size: number;
};

export default function PanResizerPage() {
  const { toast } = useToast();
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<ProcessedImage | null>(
    null
  );
  const [activePreset, setActivePreset] = useState<Preset>(presets[0]);
  const [isProcessing, setIsProcessing] = useState(false);

  const { quality, setQuality, setLastUsedTool } = useUserPreferences((state) => ({ ...state.panResizer, setLastUsedTool: state.setLastUsedTool }));

  useEffect(() => {
    setLastUsedTool('/pan-resizer');
  }, [setLastUsedTool]);

  const widthPx = Math.round(cmToPx(activePreset.width, activePreset.dpi));
  const heightPx = Math.round(cmToPx(activePreset.height, activePreset.dpi));

  const handleFileAdded = useCallback(
    (files: File[]) => {
      const file = files[0];
      if (file && file.type.startsWith("image/")) {
        setOriginalFile(file);
        const reader = new FileReader();
        reader.onload = (e) => {
          setOriginalImageUrl(e.target?.result as string);
          setProcessedImage(null);
        };
        reader.readAsDataURL(file);
      } else {
        toast({
          variant: "destructive",
          title: "Invalid File",
          description: "Please upload a valid image file (JPG, PNG).",
        });
      }
    },
    [toast]
  );

  const handleResize = useCallback(async () => {
    if (!originalImageUrl) return;

    setIsProcessing(true);
    const image = new window.Image();
    image.src = originalImageUrl;
    image.onload = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = widthPx;
      canvas.height = heightPx;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        ctx.drawImage(image, 0, 0, widthPx, heightPx);
        const dataUrl = canvas.toDataURL(originalFile?.type || 'image/jpeg', quality / 100);
        const blob = await (await fetch(dataUrl)).blob();

        setProcessedImage({
          dataUrl,
          name: `${activePreset.name.toLowerCase()}-${originalFile?.name || 'image.jpg'}`,
          size: blob.size,
        });
      }
      setIsProcessing(false);
    };
    image.onerror = () => setIsProcessing(false);
  }, [originalImageUrl, originalFile, widthPx, heightPx, quality, activePreset.name]);

  const reset = () => {
    setOriginalFile(null);
    setOriginalImageUrl(null);
    setProcessedImage(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">PAN Card Resizer</h1>
        <p className="text-muted-foreground">
          Resize your photo and signature to official PAN card specifications.
        </p>
      </div>

      {!originalFile ? (
        <FileDropzone
          onFilesAdded={handleFileAdded}
          accept={{ "image/jpeg": [], "image/png": [] }}
          multiple={false}
          label="Upload Photo or Signature"
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Tabs
                defaultValue={activePreset.name}
                onValueChange={(value) => {
                  const newPreset = presets.find((p) => p.name === value);
                  if (newPreset) setActivePreset(newPreset);
                  setProcessedImage(null);
                }}
              >
                <TabsList className="grid w-full grid-cols-2">
                  {presets.map((p) => (
                    <TabsTrigger key={p.name} value={p.name}>
                      {p.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              <div>
                <Label>Dimensions</Label>
                <p className="text-sm font-medium">
                  {activePreset.width}cm x {activePreset.height}cm ({widthPx}px x {heightPx}px @ {activePreset.dpi}dpi)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quality">Quality ({quality}%)</Label>
                <Slider
                  id="quality"
                  min={10}
                  max={100}
                  step={5}
                  value={[quality]}
                  onValueChange={(value) => setQuality(value[0])}
                />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  onClick={handleResize}
                  disabled={isProcessing}
                  className="w-full"
                >
                  {isProcessing ? "Resizing..." : "Resize Image"}
                </Button>
                <Button onClick={reset} variant="outline" className="w-full">
                  <X className="mr-2 h-4 w-4" /> New File
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
            </CardHeader>
            <CardContent>
              {processedImage ? (
                <div className="space-y-4">
                  <h3 className="font-semibold">Processed Image</h3>
                  <Image
                    src={processedImage.dataUrl}
                    alt="Processed"
                    width={widthPx}
                    height={heightPx}
                    className="rounded-md border"
                    style={{ objectFit: "contain", aspectRatio: `${widthPx}/${heightPx}` }}
                  />
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      Size: {formatBytes(processedImage.size)}
                    </p>
                    <Button asChild>
                      <a
                        href={processedImage.dataUrl}
                        download={processedImage.name}
                      >
                        <Download className="mr-2 h-4 w-4" /> Download
                      </a>
                    </Button>
                  </div>
                </div>
              ) : (
                originalImageUrl && (
                  <div className="space-y-4">
                    <h3 className="font-semibold">Original Image</h3>
                    <div className="relative w-full overflow-hidden rounded-md border" style={{paddingBottom: '75%'}}>
                        <Image
                          src={originalImageUrl}
                          alt="Original"
                          layout="fill"
                          objectFit="contain"
                          className="p-4"
                        />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Original Size: {formatBytes(originalFile.size)}
                    </p>
                  </div>
                )
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
