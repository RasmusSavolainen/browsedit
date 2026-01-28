interface StatusBarProps {
  charCount: number;
  wordCount: number;
  hasText: boolean;
  versionsCount: number;
  showVersions: boolean;
  onToggleVersions: () => void;
  countdown: number;
  isCountdownActive: boolean;
  isWaitingForIdle: boolean;
  onCopyURL: () => void;
  onNewFile: () => void;
  onManualSave: () => void;
  isAutosaveEnabled: boolean;
  onToggleAutosave: () => void;
  isCopied: boolean;
}

export function StatusBar({
  charCount,
  wordCount,
  hasText,
  versionsCount,
  showVersions,
  onToggleVersions,
  countdown,
  isCountdownActive,
  isWaitingForIdle,
  onCopyURL,
  onNewFile,
  onManualSave,
  isAutosaveEnabled,
  onToggleAutosave,
  isCopied,
}: StatusBarProps) {
  return (
    <div className='h-12 bg-gray-900 px-4 flex items-center justify-between text-sm text-gray-400 border-t border-gray-700'>
      <div className='flex items-center gap-4'>
        <span title='characters and words'>
          {charCount} characters • {wordCount} words
        </span>
      </div>

      <div className='flex gap-4'>
        {versionsCount > 0 && (
          <button
            onClick={onToggleVersions}
            className='text-xs text-blue-400 hover:text-blue-300 transition-colors'
          >
            {versionsCount} versions {showVersions ? '▼' : '▲'}
          </button>
        )}
        {(isCountdownActive || isWaitingForIdle) && isAutosaveEnabled && (
          <div className='flex items-center gap-2'>
            {isCountdownActive && (
              <span className='text-xs text-blue-400 font-mono'>
                {countdown}s
              </span>
            )}
          </div>
        )}
        <button
          onClick={onToggleAutosave}
          title='Toggle auto versioning'
          className={`text-xs transition-colors ${
            isAutosaveEnabled
              ? 'text-green-400 hover:text-green-300'
              : 'text-gray-500 hover:text-gray-400'
          }`}
        >
          {isAutosaveEnabled ? 'ON' : 'OFF'}
        </button>
        <button
          onClick={onManualSave}
          disabled={!hasText}
          title='Save a new version'
          className={`px-3 py-1 border rounded text-xs transition-colors ${
            hasText
              ? 'border-blue-600 text-blue-300 hover:bg-blue-900/20'
              : 'border-gray-700 text-gray-600 cursor-not-allowed'
          }`}
        >
          Save
        </button>
        <button
          onClick={onCopyURL}
          className={`px-3 py-1 border rounded text-xs transition-colors ${
            isCopied
              ? 'border-green-500 text-green-400 bg-green-900/20'
              : 'border-gray-600 text-gray-300 hover:bg-gray-700'
          }`}
        >
          {isCopied ? 'Copied!' : 'Copy URL'}
        </button>
        <button
          onClick={onNewFile}
          className='px-3 py-1 border border-gray-600 rounded text-gray-300 hover:bg-gray-700 transition-colors text-xs'
        >
          New File
        </button>
      </div>
    </div>
  );
}
