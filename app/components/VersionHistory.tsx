import { Version } from '../hooks/useVersioning';

interface VersionHistoryProps {
  versions: Version[];
  currentVersionId: string | null;
  onLoadVersion: (version: Version) => void;
}

export function VersionHistory({
  versions,
  currentVersionId,
  onLoadVersion,
}: VersionHistoryProps) {
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const versionDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    const timeString = date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (versionDate.getTime() === today.getTime()) {
      // Same day - just show time
      return timeString;
    } else if (versionDate.getTime() === yesterday.getTime()) {
      // Yesterday
      return `Yesterday, ${timeString}`;
    } else {
      // Different day - show date + time
      const dateString = date.toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
      });
      return `${dateString}, ${timeString}`;
    }
  };

  const getTimeSince = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <div className='h-60 bg-gray-800 border-t border-gray-700 overflow-y-auto'>
      <div className='p-3'>
        <div className='text-xs text-gray-400 mb-2'>
          Version History ({versions.length})
        </div>
        <div className='space-y-1'>
          {versions
            .slice()
            .reverse()
            .map((version) => (
              <div
                key={version.id}
                className={`p-2 rounded text-xs cursor-pointer transition-colors ${
                  currentVersionId === version.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                }`}
                onClick={() => onLoadVersion(version)}
              >
                <div className='flex justify-between items-center mb-1'>
                  <span className='font-mono'>
                    {formatTime(version.timestamp)}
                  </span>
                  <span className='text-gray-400'>
                    {getTimeSince(version.timestamp)}
                  </span>
                </div>
                <div className='text-gray-400 truncate'>
                  {version.content.slice(-50)}
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
