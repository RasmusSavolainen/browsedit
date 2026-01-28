import { useCallback } from 'react';
import LZString from 'lz-string';
import { Version } from './useVersioning';

export function useUrlStorage() {
  const updateURL = useCallback((content: string, versions: Version[] = []) => {
    if (typeof window === 'undefined') return;

    const compressed = LZString.compressToEncodedURIComponent(content);
    const versionsCompressed =
      versions.length > 0
        ? LZString.compressToEncodedURIComponent(JSON.stringify(versions))
        : '';

    const params = new URLSearchParams();
    if (content.trim()) params.set('t', compressed);
    if (versionsCompressed) params.set('v', versionsCompressed);

    const newURL = params.toString()
      ? `${window.location.origin}${window.location.pathname}?${params.toString()}`
      : `${window.location.origin}${window.location.pathname}`;

    window.history.replaceState({}, '', newURL);
  }, []);

  const loadFromURL = useCallback(() => {
    if (typeof window === 'undefined') return { text: '', versions: [] };

    const urlParams = new URLSearchParams(window.location.search);
    const compressed = urlParams.get('t');
    const versionsCompressed = urlParams.get('v');

    let loadedText = '';
    let loadedVersions: Version[] = [];

    if (compressed) {
      try {
        const decompressed =
          LZString.decompressFromEncodedURIComponent(compressed);
        if (decompressed) {
          loadedText = decompressed;
        }
      } catch (error) {
        console.error('Failed to decompress text from URL:', error);
      }
    }

    if (versionsCompressed) {
      try {
        const decompressed =
          LZString.decompressFromEncodedURIComponent(versionsCompressed);
        if (decompressed) {
          loadedVersions = JSON.parse(decompressed);
        }
      } catch (error) {
        console.error('Failed to decompress versions from URL:', error);
      }
    }

    return { text: loadedText, versions: loadedVersions };
  }, []);

  return { updateURL, loadFromURL };
}
