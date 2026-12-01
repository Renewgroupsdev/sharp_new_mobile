import { CHAT_ATTACHMENT } from '../../../core/constants/appConstants';
import { Attachment, AttachmentKind } from '../model/chat.types';

/**
 * THE ONE PLACE that picks a photo / video / document to send in chat.
 *
 * Right now it returns sample files so the whole flow can be used and tested.
 * To use real pickers, install `react-native-image-picker` (photos, videos) and
 * `@react-native-documents/picker` (documents), rebuild the app, and replace `pickAttachment`:
 *
 *   photo / video -> launchImageLibrary({ mediaType: kind === 'image' ? 'photo' : 'video' })
 *                    then map  assets[0] -> { name: fileName, sizeBytes: fileSize, uri }
 *   document      -> pick({ type: [types.allFiles] })  then map -> { name, sizeBytes: size, uri }
 *
 * Size limits (CHAT_ATTACHMENT in core/constants/appConstants.ts) are checked by the chat
 * room for every file, whichever picker is used. Nothing else in Chat changes.
 */
const MB = 1024 * 1024;

const counters: Record<AttachmentKind, number> = { image: 0, video: 0, file: 0 };

/** SAMPLE picker. Every second video / document is over the limit, so the error can be seen. */
export const pickAttachment = async (kind: AttachmentKind): Promise<Attachment | null> => {
  const n = ++counters[kind];
  const tooBig = n % 2 === 0;
  switch (kind) {
    case 'image':
      return { name: `IMG_${2040 + n}.jpg`, sizeBytes: 1.4 * MB };
    case 'video':
      return tooBig
        ? { name: `long_recording_${n}.mp4`, sizeBytes: (CHAT_ATTACHMENT.MAX_VIDEO_MB + 15) * MB }
        : { name: `clip_${n}.mp4`, sizeBytes: 8.5 * MB };
    default:
      return tooBig
        ? { name: `Handbook_${n}.pdf`, sizeBytes: (CHAT_ATTACHMENT.MAX_FILE_MB + 4) * MB }
        : { name: `Assignment_Brief_${n}.pdf`, sizeBytes: 420 * 1024 };
  }
};
