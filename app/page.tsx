'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useVersioning, Version } from './hooks/useVersioning';
import { useCountdown } from './hooks/useCountdown';
import { useUrlStorage } from './hooks/useUrlStorage';
import { VersionHistory } from './components/VersionHistory';
import { StatusBar } from './components/StatusBar';

export default function Home() {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showVersions, setShowVersions] = useState(false);
  const [currentVersionId, setCurrentVersionId] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isAutosaveEnabled, setIsAutosaveEnabled] = useState(true);
  const lastTextRef = useRef('');
  const currentTextRef = useRef('');

  const { versions, saveVersion, loadVersions } = useVersioning();
  const { updateURL, loadFromURL } = useUrlStorage();

  useEffect(() => {
    currentTextRef.current = text;
  }, [text]);

  const handleCountdownComplete = useCallback(() => {
    const currentText = currentTextRef.current;
    saveVersion(currentText);
    lastTextRef.current = currentText;
  }, [saveVersion]);

  const {
    countdown,
    isActive: isCountdownActive,
    isWaitingForIdle,
    startCountdown,
    stopCountdown,
    updateTypingTime,
  } = useCountdown(handleCountdownComplete);

  useEffect(() => {
    const { text: loadedText, versions: loadedVersions } = loadFromURL();
    setText(loadedText);
    loadVersions(loadedVersions);
    lastTextRef.current = loadedText;
    currentTextRef.current = loadedText;
    setIsLoading(false);
  }, [loadFromURL, loadVersions]);

  useEffect(() => {
    if (isLoading) return;
    const timeoutId = setTimeout(() => {
      updateURL(text, versions);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [text, versions, updateURL, isLoading]);

  useEffect(() => {
    if (isLoading || text === lastTextRef.current || !isAutosaveEnabled) return;
    if (
      text.trim() &&
      text !== lastTextRef.current &&
      !isCountdownActive &&
      !isWaitingForIdle
    ) {
      startCountdown();
    }
  }, [
    text,
    startCountdown,
    isLoading,
    isCountdownActive,
    isWaitingForIdle,
    isAutosaveEnabled,
  ]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    setCurrentVersionId(null);
    updateTypingTime();
  };

  const copyURL = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy URL:', error);
    }
  };

  const newFile = () => {
    window.open(window.location.origin + window.location.pathname, '_blank');
  };

  const manualSave = () => {
    if (!text.trim()) return;
    const currentText = currentTextRef.current;
    saveVersion(currentText);
    lastTextRef.current = currentText;
    stopCountdown();
  };

  const toggleAutosave = () => {
    setIsAutosaveEnabled((prev) => {
      const newValue = !prev;
      if (!newValue) {
        stopCountdown();
      }
      return newValue;
    });
  };

  const loadVersion = (version: Version) => {
    setText(version.content);
    setCurrentVersionId(version.id);
    setShowVersions(false);
    lastTextRef.current = version.content;
    currentTextRef.current = version.content;
    stopCountdown();
  };

  if (isLoading) {
    return (
      <div className='h-screen bg-gray-900 flex items-center justify-center'>
        <div className='text-gray-400'>Loading...</div>
      </div>
    );
  }

  const charCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className='h-screen bg-gray-900 flex flex-col'>
      <textarea
        className='w-screen flex-1 p-4 bg-gray-800 text-gray-100 border-none resize-none focus:outline-none font-mono text-sm leading-relaxed placeholder-gray-500'
        style={{ height: showVersions ? '70vh' : '95vh' }}
        value={text}
        onChange={handleTextChange}
        placeholder='...'
        autoFocus
      />

      {showVersions && (
        <VersionHistory
          versions={versions}
          currentVersionId={currentVersionId}
          onLoadVersion={loadVersion}
        />
      )}

      <StatusBar
        charCount={charCount}
        wordCount={wordCount}
        hasText={!!text.trim()}
        versionsCount={versions.length}
        showVersions={showVersions}
        onToggleVersions={() => setShowVersions(!showVersions)}
        countdown={countdown}
        isCountdownActive={isCountdownActive}
        isWaitingForIdle={isWaitingForIdle}
        onCopyURL={copyURL}
        onNewFile={newFile}
        onManualSave={manualSave}
        isAutosaveEnabled={isAutosaveEnabled}
        onToggleAutosave={toggleAutosave}
        isCopied={isCopied}
      />
    </div>
  );
}
