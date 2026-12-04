import { errorCodes, isErrorWithCode, pick, types } from '@react-native-documents/picker';
import { launchImageLibrary } from 'react-native-image-picker';

import { Attachment, AttachmentKind } from '../model/chat.types';

/**
 * THE ONE PLACE that picks a photo / video / document to send in chat.
 *
 *  photo / video -> the phone's media library (react-native-image-picker)
 *  document      -> the system file picker (@react-native-documents/picker)
 *
 * Returns null when the user cancels. Throws an Error (message ready to show) when the picker fails.
 * Size limits (CHAT_ATTACHMENT in core/constants/appConstants.ts) are checked by the chat room.
 */
const pickMedia = async (kind: 'image' | 'video'): Promise<Attachment | null> => {
  const res = await launchImageLibrary({
    mediaType: kind === 'image' ? 'photo' : 'video',
    selectionLimit: 1,
  });
  if (res.didCancel) {
    return null;
  }
  if (res.errorCode) {
    throw new Error(res.errorMessage ?? 'Could not open the library.');
  }
  const asset = res.assets?.[0];
  if (!asset?.uri) {
    return null;
  }
  return {
    uri: asset.uri,
    name: asset.fileName ?? (kind === 'image' ? 'photo.jpg' : 'video.mp4'),
    sizeBytes: asset.fileSize ?? 0,
    mime: asset.type ?? (kind === 'image' ? 'image/jpeg' : 'video/mp4'),
  };
};

const pickDocument = async (): Promise<Attachment | null> => {
  try {
    const [file] = await pick({ type: [types.allFiles] });
    if (!file?.uri) {
      return null;
    }
    return {
      uri: file.uri,
      name: file.name ?? 'document',
      sizeBytes: file.size ?? 0,
      mime: file.type ?? 'application/octet-stream',
    };
  } catch (err) {
    if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
      return null;
    }
    throw new Error('Could not open the file picker.');
  }
};

export const pickAttachment = (kind: AttachmentKind): Promise<Attachment | null> =>
  kind === 'file' ? pickDocument() : pickMedia(kind);
