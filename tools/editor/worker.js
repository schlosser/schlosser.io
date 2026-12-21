self.onmessage = async ({ data: file }) => {
  let image, hash, thumb;
  try {
    const bytes = await crypto.subtle.digest(
      "SHA-256",
      await file.arrayBuffer(),
    );
    hash = Array.from(new Uint8Array(bytes), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    image = await createImageBitmap(file, {
      resizeWidth: 320,
      resizeQuality: "medium",
    });
    const canvas = new OffscreenCanvas(image.width, image.height);
    canvas.getContext("2d").drawImage(image, 0, 0);
    thumb = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.8 });
  } catch {
    /* The authenticated server can generate the thumbnail too. */
  } finally {
    image?.close();
    self.postMessage({ thumb, hash });
  }
};
