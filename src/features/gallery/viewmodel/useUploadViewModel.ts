import { useCallback, useState } from 'react';
import { Keyboard } from 'react-native';

import { toApiError } from '../../../core/api';
import {
  GalleryEvent,
  LIMITS,
  PickedFile,
  UploadFormErrors,
  UploadFormValues,
  validateFile,
} from '../model/gallery.types';
import { GalleryService } from '../service/galleryService';
import { pickMedia } from '../service/mediaPicker';

interface Args {
  /** Add into this event (its details are filled in and locked), or null for a new event */
  event: GalleryEvent | null;
  onUploaded: (event: GalleryEvent, added: number) => void;
}

/** "Add photos / videos" form: event details, chosen files, validation and upload */
export const useUploadViewModel = ({ event, onUploaded }: Args) => {
  const [values, setValues] = useState<UploadFormValues>({
    title: event?.title ?? '',
    eventName: event?.eventName ?? '',
    date: event?.date ?? '',
    description: event?.description ?? '',
  });
  const [files, setFiles] = useState<PickedFile[]>([]);
  /** One line per rejected file (too big): those files are NOT added */
  const [fileErrors, setFileErrors] = useState<string[]>([]);
  const [errors, setErrors] = useState<UploadFormErrors>({});
  const [picking, setPicking] = useState(false);
  const [pickMessage, setPickMessage] = useState<string | null>(null);
  const [datePicker, setDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const set = useCallback(<K extends keyof UploadFormValues>(key: K, value: UploadFormValues[K]) => {
    setValues(v => ({ ...v, [key]: value }));
    setErrors(e => (key === 'title' ? { ...e, title: undefined } : e));
    setSaveError(null);
  }, []);

  const onBrowse = useCallback(async () => {
    const remaining = LIMITS.maxFiles - files.length;
    if (remaining <= 0 || picking) {
      setPickMessage(`You can upload up to ${LIMITS.maxFiles} files at a time.`);
      return;
    }
    setPicking(true);
    try {
      const result = await pickMedia(remaining);
      const accepted: PickedFile[] = [];
      const rejected: string[] = [];
      result.files.forEach(f => {
        const problem = validateFile(f);
        if (problem) {
          rejected.push(problem);
        } else {
          accepted.push(f);
        }
      });
      setFiles(list => [...list, ...accepted].slice(0, LIMITS.maxFiles));
      setFileErrors(rejected);
      setPickMessage(result.message ?? null);
      if (accepted.length > 0) {
        setErrors(e => ({ ...e, files: undefined }));
      }
    } finally {
      setPicking(false);
    }
  }, [files.length, picking]);

  const removeFile = useCallback((index: number) => {
    setFiles(list => list.filter((_, i) => i !== index));
    setPickMessage(null);
  }, []);

  const onSubmit = useCallback(async () => {
    if (saving) {
      return;
    }
    const e: UploadFormErrors = {};
    if (!values.title.trim()) {
      e.title = 'Enter a title.';
    }
    if (files.length === 0) {
      e.files = 'Choose at least one photo or video.';
    }
    setErrors(e);
    if (e.title || e.files) {
      return;
    }
    Keyboard.dismiss();
    setSaving(true);
    try {
      const saved = await GalleryService.addItems(event?.id ?? null, values, files);
      onUploaded(saved, files.length);
    } catch (err) {
      setSaveError(toApiError(err).message);
    } finally {
      setSaving(false);
    }
  }, [saving, values, files, event, onUploaded]);

  return {
    values,
    set,
    errors,
    files,
    fileErrors,
    dismissFileErrors: () => setFileErrors([]),
    picking,
    pickMessage,
    saving,
    saveError,
    onBrowse,
    removeFile,
    onSubmit,
    datePicker,
    openDatePicker: () => setDatePicker(true),
    closeDatePicker: () => setDatePicker(false),
    /** Event details cannot be changed when adding to an existing event */
    detailsLocked: !!event,
  };
};
