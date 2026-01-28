import { useState, useCallback, useRef } from 'react';

export interface Version {
  id: string;
  content: string;
  timestamp: number;
}

export function useVersioning() {
  const [versions, setVersions] = useState<Version[]>([]);
  const lastTextRef = useRef('');

  const generateVersionId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  };

  const saveVersion = useCallback((content: string) => {
    if (!content.trim() || content === lastTextRef.current) return false;

    const newVersion: Version = {
      id: generateVersionId(),
      content,
      timestamp: Date.now(),
    };

    setVersions((prev) => {
      const updated = [...prev, newVersion].slice(-100);
      return updated;
    });

    lastTextRef.current = content;
    return true;
  }, []);

  const loadVersions = useCallback((loadedVersions: Version[]) => {
    setVersions(loadedVersions);
    if (loadedVersions.length > 0) {
      lastTextRef.current = loadedVersions[loadedVersions.length - 1].content;
    }
  }, []);

  return {
    versions,
    saveVersion,
    loadVersions,
  };
}
