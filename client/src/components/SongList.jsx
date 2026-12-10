import { useState } from 'react';
import { usePlayer } from '../context/PlayerContext';
import SongItem from './SongItem';
import EmptyState from './EmptyState';

export default function SongList({
  songs = [],
  selectable = false,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  draggable = false,
  onReorder,
  renderActions,
  emptyTitle = 'No songs found',
  emptyDescription = 'Try changing your search or filters.',
}) {
  const { currentSong, isPlaying, playSong } = usePlayer();
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  if (!songs || songs.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  const allSelected =
    selectable && songs.length > 0 && songs.every((song) => selectedIds.includes(song._id));

  const performReorder = (fromIndex, toIndex) => {
    if (
      fromIndex === null ||
      toIndex === null ||
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= songs.length ||
      toIndex >= songs.length
    ) {
      return;
    }
    const updated = [...songs];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    onReorder?.(updated);
  };

  const handleDrop = (targetIndex) => {
    performReorder(dragIndex, targetIndex);
    setDragIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className="space-y-1.5">
      {selectable ? (
        <div className="flex items-center justify-between rounded-xl bg-[#161616] px-4 py-2.5 text-xs text-neutral-400 border border-white/5">
          <label className="flex cursor-pointer items-center gap-2.5 font-semibold text-neutral-200">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={() => onToggleSelectAll?.(!allSelected)}
              className="h-4 w-4 rounded border-neutral-600 bg-[#121212] accent-[#1DB954] focus:ring-2 focus:ring-[#1DB954]"
            />
            <span>Select all ({songs.length})</span>
          </label>
          {draggable && (
            <span className="hidden sm:inline text-neutral-400">
              Drag rows (⋮⋮) or use ↑ / ↓ to reorder
            </span>
          )}
        </div>
      ) : (
        <div className="hidden sm:flex items-center justify-between px-4 pb-1 text-[11px] font-bold uppercase tracking-wider text-neutral-500 border-b border-white/5">
          <span># &nbsp;&nbsp; Track</span>
          <span className="hidden lg:inline">Plays &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Time</span>
        </div>
      )}

      {songs.map((song, index) => (
        <SongItem
          key={`${song._id}-${index}`}
          song={song}
          index={index}
          totalCount={songs.length}
          isCurrent={currentSong?._id === song._id}
          isPlaying={isPlaying}
          onPlay={(targetSong) => playSong(targetSong, songs)}
          selectable={selectable}
          selected={selectedIds.includes(song._id)}
          onToggleSelect={onToggleSelect}
          draggable={draggable}
          isDragging={dragIndex === index}
          isDragOver={dragOverIndex === index && dragIndex !== index}
          onDragStart={(idx) => setDragIndex(idx)}
          onDragOver={(idx) => setDragOverIndex(idx)}
          onDrop={handleDrop}
          onDragEnd={() => {
            setDragIndex(null);
            setDragOverIndex(null);
          }}
          onMoveUp={(idx) => performReorder(idx, idx - 1)}
          onMoveDown={(idx) => performReorder(idx, idx + 1)}
          actions={renderActions ? renderActions(song, index) : null}
        />
      ))}
    </div>
  );
}
