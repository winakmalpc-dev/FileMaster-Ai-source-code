"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useUserPreferences } from "@/lib/store";
import { FileDropzone } from "@/components/file-dropzone";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Download, X } from "lucide-react";
import Image from "next/image";
import { formatBytes } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

type ProcessedImage = {
  dataUrl: string;
  name: string;
  size: number;
};

export default function ImageResizerPage() {
  const { toast } = useToast();
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<ProcessedImage | null>(
    null
  );
  const originalImageRef = useRef<HTMLImageElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const {
    width,
    height,
    quality,
    keepAspectRatio,
    setDimensions,
    setQuality,
    setKeepAspectRatio,
    setLastUsedTool,
  } = useUserPreferences((state) => ({ ...state.imageResizer, setLastUsedTool: state.setLastUsedTool }));

  useEffect(() => {
    setLastUsedTool('/image-resizer');
  }, [setLastUsedTool]);
  
  const handleFileAdded = useCallback((files: File[]) => {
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
        description: "Please upload a valid image file (JPG, PNG, GIF).",
      });
    }
  }, [toast]);

  const handleDimensionChange = (e: React.ChangeEvent<HTMLInputElement>, dimension: 'width' | 'height') => {
    const value = parseInt(e.target.value, 10);
    if (!originalImageRef.current || !keepAspectRatio) {
      setDimensions(dimension === 'width' ? value : width, dimension === 'height' ? value : height);
    } else {
      const { naturalWidth, naturalHeight } = originalImageRef.current;
      const aspectRatio = naturalWidth / naturalHeight;
      if (dimension === 'width') {
        setDimensions(value, Math.round(value / aspectRatio));
      } else {
        setDimensions(Math.round(value * aspectRatio), value);
      }
    }
  }

  const handleResize = useCallback(async () => {
    if (!originalFile || !originalImageUrl) return;

    setIsProcessing(true);
    const image = originalImageRef.current;
    if (!image) {
      setIsProcessing(false);
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.drawImage(image, 0, 0, width, height);

      const dataUrl = canvas.toDataURL(originalFile.type, quality / 100);
      const blob = await (await fetch(dataUrl)).blob();

      setProcessedImage({
        dataUrl,
        name: `resized-${originalFile.name}`,
        size: blob.size,
      });
    }

    setIsProcessing(false);
  }, [originalFile, originalImageUrl, width, height, quality]);

  const reset = () => {
    setOriginalFile(null);
    setOriginalImageUrl(null);
    setProcessedImage(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Image Resizer</h1>
        <p className="text-muted-foreground">
          Upload an image to resize, crop, and adjust its quality.
        </p>
      </div>

      {!originalFile ? (
        <FileDropzone
          onFilesAdded={handleFileAdded}
          accept={{ "image/*": [".jpeg", ".jpg", ".png", ".gif"] }}
          multiple={false}
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="width">Width (px)</Label>
                  <Input
                    id="width"
                    type="number"
                    value={width}
                    onChange={(e) => handleDimensionChange(e, 'width')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Height (px)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={height}
                    onChange={(e) => handleDimensionChange(e, 'height')}
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="aspect-ratio"
                  checked={keepAspectRatio}
                  onCheckedChange={(checked) => setKeepAspectRatio(Boolean(checked))}
                />
                <Label htmlFor="aspect-ratio">Keep aspect ratio</Label>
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
                  {isProcessing ? "Processing..." : "Apply Changes"}
                </Button>
                <Button onClick={reset} variant="outline" className="w-full">
                  <X className="mr-2 h-4 w-4" /> Reset
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {originalImageUrl && (
                <div className="hidden">
                  <Image
                    ref={originalImageRef}
                    src={originalImageUrl}
                    alt="Original"
                    width={0}
                    height={0}
                    style={{width: 'auto', height: 'auto'}}
                    onLoad={(e) => {
                      const target = e.target as HTMLImageElement;
                      if (keepAspectRatio) {
                        setDimensions(target.naturalWidth, target.naturalHeight);
                      }
                    }}
                  />
                </div>
              )}
              {processedImage ? (
                <div>
                  <h3 className="mb-2 font-semibold">Processed Image</h3>
                  <Image
                    src={processedImage.dataUrl}
                    alt="Processed"
                    width={width}
                    height={height}
                    className="w-full rounded-md border"
                    style={{ objectFit: "contain", aspectRatio: `${width}/${height}` }}
                  />
                  <div className="mt-4 flex items-center justify-between">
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
                  <div>
                    <h3 className="mb-2 font-semibold">Original Image</h3>
                    <Image
                      src={originalImageUrl}
                      alt="Original"
                      width={500}
                      height={300}
                      className="w-full rounded-md border"
                      style={{ objectFit: 'contain' }}
                    />
                    <p className="mt-4 text-sm text-muted-foreground">
                      Size: {formatBytes(originalFile.size)}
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
