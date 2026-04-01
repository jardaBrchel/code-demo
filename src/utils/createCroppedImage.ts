export type PixelCrop = {
    x: number;
    y: number;
    width: number;
    height: number;
};

export async function createCroppedImage(
    imageSrc: string,
    pixelCrop: PixelCrop,
    fileName = "cropped-image.jpg"
): Promise<File> {
    const response = await fetch(imageSrc);
    const blob = await response.blob();
    const image = await createImageBitmap(blob);

    const canvas = document.createElement("canvas");
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        throw new Error("Failed to get canvas 2d context");
    }
    ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
    );

    const outputBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.9)
    );
    if (!outputBlob) {
        throw new Error("Failed to create blob from canvas");
    }
    return new File([outputBlob], fileName, { type: "image/jpeg" });
}
