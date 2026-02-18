export const trackFileUpload = () => {
  localStorage.setItem('splitdox_uploaded', 'true');
  window.dispatchEvent(new CustomEvent('splitdox_interaction'));
};

export const trackFileDownload = () => {
  const hasDownloaded = localStorage.getItem('splitdox_downloaded');
  if (!hasDownloaded) {
    localStorage.setItem('splitdox_downloaded', 'true');
    window.dispatchEvent(new CustomEvent('splitdox_first_download'));
  }
  window.dispatchEvent(new CustomEvent('splitdox_interaction'));
};

export const hasUploadedFile = () => {
  return localStorage.getItem('splitdox_uploaded') === 'true';
};

export const hasDownloadedFile = () => {
  return localStorage.getItem('splitdox_downloaded') === 'true';
};

export const hasUsedTool = () => {
  return hasUploadedFile() || hasDownloadedFile();
};
