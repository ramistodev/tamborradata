/** Some browsers are still reading the file after the click. */
const URL_LIFETIME = 60_000;

/** The menu of the device only exists on secure (https) pages. */
export const canShareFile = (file: File): boolean =>
  navigator.canShare?.({ files: [file] }) ?? false;

/** Whether the menu of the device could be opened. */
export async function openShareMenu(file: File): Promise<boolean> {
  if (!canShareFile(file)) return false;

  try {
    // Only the image: with a text next to it, some apps do not take it as a photo
    await navigator.share({ files: [file] });
    return true;
  } catch (error) {
    // Closing the menu is not a failure
    return error instanceof DOMException && error.name === 'AbortError';
  }
}

export function downloadFile(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.hidden = true;
  // Inside the page, as not every browser follows a loose link
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), URL_LIFETIME);
}

/** Not the address of a blob: some browsers of the iPhone cannot save an image from one. */
export const readAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
