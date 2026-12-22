'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Video, Check, Lock, X, Loader2, Crop as CropIcon, Images, Plus, Film } from 'lucide-react';
import Link from 'next/link';
import { useEvent } from '@/context/EventContext';
import { processUploadedImage, isValidImageFile, isHeicFile } from '@/lib/imageProcessor';
import PhotoFrame from '@/components/PhotoFrame';
import PhotoCropDialog from '@/components/PhotoCropDialog';
import { readVideoDuration } from '@/lib/videoDuration';
import { compressVideo, maxPickableVideoBytes, MAX_VIDEO_BYTES, VIDEO_MESSAGES, oversizeMessage } from '@/lib/videoCompressor';
import LegalLink from '@/components/LegalLink';

// One post can hold several photos and videos. Videos are big even after shrinking, so fewer of them.
const MAX_ITEMS = 10;
const MAX_VIDEOS = 3;
const PHOTO_OPTIONS = { maxDimension: 2000, quality: 0.88 };

interface PickedItem {
  id: number;
  file: File;
  type: 'photo' | 'video';
  /** What the tile shows: an instant preview, then the processed file */
  preview: string | null;
  /** The processed file to upload (data URL); null while still being prepared */
  url: string | null;
  /** 0-1 while a video is being shrunk */
  progress: number | null;
  duration?: string | null;
}

const isVideoFile = (file: File) => file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/i.test(file.name);

const readAsDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

export default function UploadPage() {
  const router = useRouter();
  const { currentEvent, guestName, prompts, addMemory, addMultipleMemories, triggerToast } = useEvent();

  const [authorInput, setAuthorInput] = useState(guestName || '');
  const [mediaType, setMediaType] = useState<'photo' | 'video'>('photo');
  const [items, setItems] = useState<PickedItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [caption, setCaption] = useState('');
  const [promptId, setPromptId] = useState(prompts[0]?.id || 'fav-chapter');
  const [isPrivate, setIsPrivate] = useState(false);
  const [croppingId, setCroppingId] = useState<number | null>(null);
  // Phones and tablets get a direct camera button; on a computer the camera option would just open files
  const [hasCamera, setHasCamera] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const libraryInputRef = useRef<HTMLInputElement | null>(null);
  const nextIdRef = useRef(1);
  const itemsRef = useRef<PickedItem[]>([]);
  itemsRef.current = items;
  // Files are prepared one at a time, so a phone never shrinks several videos at once
  const queueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (guestName && !authorInput) setAuthorInput(guestName);
  }, [guestName]);

  useEffect(() => {
    try {
      setHasCamera(window.matchMedia('(pointer: coarse)').matches);
    } catch (e) {}
  }, []);

  // Ensure promptId always belongs to the active event's prompts
  useEffect(() => {
    if (prompts.length > 0 && !prompts.some((p) => p.id === promptId)) setPromptId(prompts[0].id);
  }, [prompts, promptId]);

  // Free instant previews when leaving the page
  useEffect(
    () => () =>
      itemsRef.current.forEach((i) => {
        if (i.preview?.startsWith('blob:')) URL.revokeObjectURL(i.preview);
      }),
    []
  );

  const updateItem = (id: number, changes: Partial<PickedItem>) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...changes } : i)));

  const removeItem = (id: number) =>
    setItems((prev) => {
      const gone = prev.find((i) => i.id === id);
      if (gone?.preview?.startsWith('blob:')) URL.revokeObjectURL(gone.preview);
      return prev.filter((i) => i.id !== id);
    });

  // Shrinks photos (and converts iPhone HEIC) or shrinks videos, on the phone, before upload
  const prepare = (item: PickedItem) => {
    queueRef.current = queueRef.current.then(async () => {
      if (!itemsRef.current.some((i) => i.id === item.id)) return; // removed while waiting
      if (item.type === 'photo') {
        try {
          const { dataUrl } = await processUploadedImage(item.file, PHOTO_OPTIONS);
          setItems((prev) =>
            prev.map((i) => {
              if (i.id !== item.id) return i;
              if (i.preview?.startsWith('blob:')) URL.revokeObjectURL(i.preview);
              return { ...i, url: dataUrl, preview: dataUrl };
            })
          );
        } catch (err) {
          console.warn('Image processing error:', err);
          removeItem(item.id);
          triggerToast('Could not read that photo', 'Please try selecting another one');
        }
        return;
      }
      const durationRead = readVideoDuration(item.file);
      updateItem(item.id, { progress: 0 });
      let shown = 0;
      const { file: ready, compressed } = await compressVideo(item.file, (fraction) => {
        const pct = Math.round(fraction * 100);
        if (pct !== shown) {
          shown = pct;
          updateItem(item.id, { progress: fraction });
        }
      });
      if (ready.size > MAX_VIDEO_BYTES) {
        removeItem(item.id);
        triggerToast(...oversizeMessage(compressed));
        return;
      }
      try {
        const url = await readAsDataUrl(ready);
        updateItem(item.id, { url, progress: null, duration: await durationRead });
      } catch (err) {
        removeItem(item.id);
        triggerToast('Could not read that video', 'Please try selecting another one');
      }
    });
  };

  const addFiles = (files: File[]) => {
    const current = itemsRef.current;
    let room = MAX_ITEMS - current.length;
    let videoRoom = MAX_VIDEOS - current.filter((i) => i.type === 'video').length;
    let tooLarge = 0;
    let notMedia = 0;
    let overLimit = 0;
    const added: PickedItem[] = [];
    for (const file of files) {
      const type = isVideoFile(file) ? 'video' : 'photo';
      if (type === 'video' && file.size > maxPickableVideoBytes()) {
        tooLarge++;
        continue;
      }
      if (type === 'photo' && !isValidImageFile(file)) {
        notMedia++;
        continue;
      }
      if (room <= 0 || (type === 'video' && videoRoom <= 0)) {
        overLimit++;
        continue;
      }
      room--;
      if (type === 'video') videoRoom--;
      added.push({
        id: nextIdRef.current++,
        file,
        type,
        // Instant preview, except HEIC which most browsers can't show until it's converted
        preview: type === 'photo' && isHeicFile(file) ? null : URL.createObjectURL(file),
        url: null,
        progress: null,
      });
    }
    if (added.length > 0) {
      setItems((prev) => [...prev, ...added]);
      itemsRef.current = [...current, ...added];
      added.forEach(prepare);
    }
    if (tooLarge > 0) triggerToast(...VIDEO_MESSAGES.tooLarge(tooLarge));
    else if (notMedia > 0) triggerToast('Please select a valid image file (JPG, PNG, HEIC, WebP)');
    else if (overLimit > 0) {
      triggerToast(
        `Up to ${MAX_ITEMS} at a time`,
        `Including up to ${MAX_VIDEOS} videos. Post these, then add more.`
      );
    }
  };

  const onPicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ''; // so the same file can be picked again
    if (files.length > 0) addFiles(files);
  };

  const preparing = items.filter((i) => !i.url).length;
  const busy = preparing > 0 || isSubmitting;
  const photoCount = items.filter((i) => i.type === 'photo').length;
  const videoCount = items.length - photoCount;

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (items.length === 0) {
      (hasCamera ? cameraInputRef : libraryInputRef).current?.click();
      return;
    }
    if (busy) return;

    const finalAuthor = authorInput.trim() || guestName || 'Wedding Guest';
    const entries = items.map((i) => ({
      type: i.type,
      url: i.url as string,
      caption: caption.trim(),
      promptId,
      isPrivate,
      duration: i.type === 'video' ? i.duration || undefined : undefined,
      guestName: finalAuthor,
    }));
    setIsSubmitting(true);
    try {
      if (entries.length === 1) {
        const posted = await addMemory(entries[0]);
        // On failure stay here with everything kept, so tapping Post again retries
        if (posted) router.push(`/user/${currentEvent.id}/gallery`);
        return;
      }
      const saved = await addMultipleMemories(entries);
      if (saved.every(Boolean)) {
        router.push(`/user/${currentEvent.id}/gallery`);
        return;
      }
      // Keep only what didn't upload, ready to try again
      const savedIds = new Set(items.filter((_, idx) => saved[idx]).map((i) => i.id));
      setItems((prev) => prev.filter((i) => !savedIds.has(i.id)));
    } catch (err) {
      console.error('Error posting memory:', err);
      triggerToast('Upload failed', 'Please check your connection and try again');
    } finally {
      setIsSubmitting(false);
    }
  };

  const cropping = items.find((i) => i.id === croppingId);
  const isVideoMode = mediaType === 'video';
  const single = items.length === 1 ? items[0] : null;
  const canAddMore = items.length < MAX_ITEMS;

  const postLabel = (() => {
    const n = items.length;
    const what = videoCount === 0 ? (n === 1 ? 'photo' : 'photos') : photoCount === 0 ? (n === 1 ? 'video' : 'videos') : 'items';
    return `Post ${n === 1 ? '' : `${n} `}${what}${isPrivate ? ' privately' : ''}`;
  })();

  const tileOverlay = (item: PickedItem) =>
    !item.url && (
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm flex flex-col items-center justify-center gap-1.5 text-white text-center p-2">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="text-[12px] font-medium leading-tight">
          {item.progress !== null ? `Shrinking… ${Math.round(item.progress * 100)}%` : 'Preparing…'}
        </span>
      </div>
    );

  return (
    <div className="w-full max-w-xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className="px-4 md:px-6 pt-3 md:pt-8 space-y-6 pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-12"
      >
        {/* Header */}
        <div className="flex items-center justify-between h-10">
          <Link href={`/user/${currentEvent.id}/gallery`} className="text-[16px] font-medium text-[#2D4A3A] py-2 pr-3 press">
            Cancel
          </Link>
          <span className="text-[13px] font-medium text-[#1C2820]/45 truncate pl-3">{currentEvent.title}</span>
        </div>

        <div className="animate-fade-up">
          <h1 className="font-serif text-[36px] md:text-[44px] leading-[1.05] font-medium tracking-tight text-[#1C2820]">
            Share a moment.
          </h1>
          <p className="text-[15px] text-[#1C2820]/55 mt-1.5">It’ll appear in the live gallery and on the big screen.</p>
        </div>

        {/* Photo Tag: first, so guests pick the contest category before choosing photos */}
        {prompts.length > 0 && (
          <div className="space-y-2">
            <div className="px-1">
              <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#1C2820]/60">Photo Tag</p>
              <p className="text-xs text-[#1C2820]/50 font-medium mt-0.5">Pick the tag that best fits your photo</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {prompts.map((p) => {
                const active = promptId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPromptId(p.id)}
                    aria-pressed={active}
                    className={`min-h-10 max-w-full py-2 px-4 rounded-[20px] text-[14px] leading-snug font-medium flex items-center gap-1.5 text-left transition-colors press ${
                      active ? 'bg-[#2D4A3A] text-white' : 'bg-white border border-[#1C2820]/10 text-[#1C2820]/75'
                    }`}
                  >
                    <span className="shrink-0">{active ? <Check className="w-4 h-4" /> : p.icon}</span>
                    <span className="min-w-0">{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Photo / Video: chooses what the camera and library buttons pick */}
        <div role="tablist" aria-label="Media type" className="grid grid-cols-2 p-1 rounded-[14px] bg-[#1C2820]/[0.06]">
          {(
            [
              { id: 'photo', label: 'Photo', icon: Camera },
              { id: 'video', label: 'Video', icon: Video },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = mediaType === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMediaType(id)}
                className={`h-10 rounded-[11px] text-[15px] font-semibold flex items-center justify-center gap-2 transition-all ${
                  active ? 'bg-white text-[#1C2820] shadow-[0_1px_4px_rgba(0,0,0,0.12)]' : 'text-[#1C2820]/55'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Camera: opens the camera straight away on iPhone and Android */}
        <input
          ref={cameraInputRef}
          type="file"
          accept={isVideoMode ? 'video/*' : 'image/*'}
          capture="environment"
          onChange={onPicked}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />
        {/* Library: several at once */}
        <input
          ref={libraryInputRef}
          type="file"
          multiple
          accept={isVideoMode ? 'video/*' : 'image/*,.heic,.heif'}
          onChange={onPicked}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />

        {cropping?.url && (
          <PhotoCropDialog
            src={cropping.url}
            onCancel={() => setCroppingId(null)}
            onApply={(url) => {
              updateItem(cropping.id, { url, preview: url });
              setCroppingId(null);
            }}
          />
        )}

        {/* Media */}
        {items.length === 0 ? (
          <div className="relative aspect-[4/5] rounded-[28px] overflow-hidden bg-gradient-to-b from-white to-[#F4F1EA] border border-[#1C2820]/[0.08] shadow-[0_10px_40px_rgba(28,40,32,0.06)] flex flex-col items-center justify-center gap-5 px-8 text-center">
            <span className="w-20 h-20 rounded-full bg-[#2D4A3A] text-white flex items-center justify-center shadow-[0_12px_30px_rgba(45,74,58,0.3)]">
              {isVideoMode ? <Video className="w-9 h-9" strokeWidth={1.6} /> : <Camera className="w-9 h-9" strokeWidth={1.6} />}
            </span>
            <span className="space-y-1">
              <span className="block text-[18px] font-semibold text-[#1C2820]">
                {isVideoMode ? 'Record or choose videos' : 'Take or choose photos'}
              </span>
              <span className="block text-[14px] text-[#1C2820]/50">
                {isVideoMode ? 'Clips up to about 45 seconds' : `Up to ${MAX_ITEMS} at once · iPhone HEIC, JPG and PNG all work`}
              </span>
            </span>
            <div className="w-full max-w-xs flex flex-col gap-2.5">
              {hasCamera && (
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="h-12 rounded-2xl bg-[#2D4A3A] text-white text-[15px] font-semibold flex items-center justify-center gap-2 press"
                >
                  {isVideoMode ? <Video className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
                  {isVideoMode ? 'Record video' : 'Take photo'}
                </button>
              )}
              <button
                type="button"
                onClick={() => libraryInputRef.current?.click()}
                className={`h-12 rounded-2xl text-[15px] font-semibold flex items-center justify-center gap-2 press ${
                  hasCamera ? 'bg-white border border-[#1C2820]/12 text-[#1C2820]' : 'bg-[#2D4A3A] text-white'
                }`}
              >
                <Images className="w-5 h-5" /> {hasCamera ? 'Choose from library' : isVideoMode ? 'Choose videos' : 'Choose photos'}
              </button>
            </div>
          </div>
        ) : single ? (
          <div className="relative aspect-[4/5] rounded-[28px] overflow-hidden bg-white border border-[#1C2820]/[0.08] shadow-[0_10px_40px_rgba(28,40,32,0.06)]">
            {single.preview ? (
              single.type === 'video' ? (
                <video src={single.url || single.preview} controls muted playsInline className="absolute inset-0 w-full h-full object-contain bg-black" />
              ) : (
                <PhotoFrame src={single.preview} alt="Your photo" />
              )
            ) : (
              <div className="absolute inset-0 bg-[#1C2820]/[0.06]" />
            )}
            <div className="absolute top-3 right-3 flex gap-2">
              {single.type === 'photo' && single.url && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setCroppingId(single.id)}
                  className="h-9 px-3.5 rounded-full bg-black/50 backdrop-blur-md text-white text-[13px] font-semibold flex items-center gap-1.5 press"
                >
                  <CropIcon className="w-3.5 h-3.5" /> Crop
                </button>
              )}
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => removeItem(single.id)}
                aria-label="Remove"
                className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center press"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {tileOverlay(single)}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {items.map((item) => (
              <div key={item.id} className="relative aspect-square rounded-[16px] overflow-hidden bg-[#1C2820]/[0.06]">
                {item.preview &&
                  (item.type === 'video' ? (
                    <video src={item.url || item.preview} muted playsInline preload="metadata" className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <img src={item.preview} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  ))}
                {item.type === 'video' && item.url && (
                  <span className="absolute bottom-1.5 left-1.5 h-6 px-1.5 rounded-full bg-black/55 text-white text-[11px] font-semibold flex items-center gap-1">
                    <Film className="w-3 h-3" /> {item.duration || 'Video'}
                  </span>
                )}
                {item.type === 'photo' && item.url && (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setCroppingId(item.id)}
                    aria-label="Crop photo"
                    className="absolute bottom-1.5 left-1.5 w-7 h-7 rounded-full bg-black/55 text-white flex items-center justify-center press"
                  >
                    <CropIcon className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => removeItem(item.id)}
                  aria-label="Remove"
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/55 text-white flex items-center justify-center press"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                {tileOverlay(item)}
              </div>
            ))}
            {canAddMore && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => libraryInputRef.current?.click()}
                className="aspect-square rounded-[16px] border-2 border-dashed border-[#2D4A3A]/25 bg-white text-[#2D4A3A] flex flex-col items-center justify-center gap-1 text-[12px] font-semibold press"
              >
                <Plus className="w-6 h-6" /> Add more
              </button>
            )}
          </div>
        )}

        {/* Add more (after the first one) */}
        {items.length > 0 && canAddMore && (
          <div className="flex gap-2 -mt-2">
            {hasCamera && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => cameraInputRef.current?.click()}
                className="flex-1 h-11 rounded-2xl bg-white border border-[#1C2820]/10 text-[14px] font-semibold text-[#1C2820] flex items-center justify-center gap-2 press"
              >
                {isVideoMode ? <Video className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                {isVideoMode ? 'Record another' : 'Take another'}
              </button>
            )}
            {single && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => libraryInputRef.current?.click()}
                className="flex-1 h-11 rounded-2xl bg-white border border-[#1C2820]/10 text-[14px] font-semibold text-[#1C2820] flex items-center justify-center gap-2 press"
              >
                <Images className="w-4 h-4" /> Add more
              </button>
            )}
          </div>
        )}

        {/* Name + message (iOS grouped list) */}
        <div className="rounded-[22px] bg-white border border-[#1C2820]/[0.08] divide-y divide-[#1C2820]/[0.07] overflow-hidden">
          <label className="flex items-center gap-4 px-4 min-h-[52px]">
            <span className="text-[15px] font-medium text-[#1C2820] w-14 shrink-0">Name</span>
            <input
              type="text"
              autoComplete="name"
              autoCapitalize="words"
              value={authorInput}
              onChange={(e) => setAuthorInput(e.target.value)}
              placeholder="Your name"
              className="flex-1 min-w-0 h-[52px] bg-transparent text-[16px] text-[#1C2820] placeholder:text-[#1C2820]/35 focus:outline-none"
            />
          </label>
          <label className="block px-4 py-3">
            <span className="sr-only">Message</span>
            <textarea
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={
                items.length > 1 ? `Add a message (shown on all ${items.length})…` : `Add a message for ${currentEvent.title}…`
              }
              className="w-full bg-transparent text-[16px] leading-relaxed text-[#1C2820] placeholder:text-[#1C2820]/35 focus:outline-none resize-none"
            />
          </label>
        </div>

        {/* Private toggle */}
        <button
          type="button"
          role="switch"
          aria-checked={isPrivate}
          onClick={() => setIsPrivate(!isPrivate)}
          className="w-full rounded-[22px] bg-white border border-[#1C2820]/[0.08] px-4 py-3.5 flex items-center gap-3 text-left press"
        >
          <span className="w-9 h-9 rounded-[10px] bg-[#E9EFEA] text-[#2D4A3A] flex items-center justify-center shrink-0">
            <Lock className="w-[18px] h-[18px]" />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-[15px] font-medium text-[#1C2820]">Private: only you and the hosts</span>
            <span className="block text-[13px] text-[#1C2820]/50">Hidden from other guests and the big screen</span>
          </span>
          {/* iOS-style switch */}
          <span
            className={`relative w-[51px] h-[31px] rounded-full shrink-0 transition-colors ${
              isPrivate ? 'bg-[#2D4A3A]' : 'bg-[#1C2820]/15'
            }`}
          >
            <span
              className={`absolute top-[2px] left-[2px] w-[27px] h-[27px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.2)] transition-transform ${
                isPrivate ? 'translate-x-5' : ''
              }`}
            />
          </span>
        </button>

        <p className="px-2 text-center text-[11.5px] leading-relaxed text-[#1C2820]/50">
          Only share photos you have the right to share. By posting, you agree to our{' '}
          <LegalLink doc="terms" className="underline underline-offset-2 hover:text-[#1C2820]">Terms</LegalLink> and{' '}
          <LegalLink doc="privacy" className="underline underline-offset-2 hover:text-[#1C2820]">Privacy &amp; Security Policy</LegalLink>.
        </p>

        {/* Post button: pinned to the bottom on phones */}
        <div
          className="fixed md:static inset-x-0 bottom-0 z-40 glass md:bg-transparent md:backdrop-blur-none border-t md:border-0 border-[#1C2820]/[0.08] px-4 md:px-0 pt-3 md:pt-0"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          <button
            type="submit"
            disabled={busy}
            className="w-full max-w-xl mx-auto h-14 rounded-2xl bg-[#2D4A3A] text-white text-[16px] font-semibold flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(45,74,58,0.28)] disabled:opacity-60 press"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Posting…
              </>
            ) : preparing > 0 ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Preparing{items.length > 1 ? ` ${preparing} of ${items.length}` : ''}…
              </>
            ) : items.length > 0 ? (
              postLabel
            ) : isVideoMode ? (
              'Choose a video'
            ) : (
              'Choose a photo'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
