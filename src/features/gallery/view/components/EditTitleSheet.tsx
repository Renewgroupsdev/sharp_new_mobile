import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppButton, AppTextField, BottomSheet } from '../../../../shared/components';
import { GalleryIcon } from '../../../../shared/icons/ActionIcons';
import { ItemRef } from '../../model/gallery.types';

interface Props {
  editing: ItemRef | null;
  onClose: () => void;
  onSave: (title: string) => void;
}

/** Form content: mounted fresh for every item, so it starts with that item's title */
const Form = ({ editing, onClose, onSave }: { editing: ItemRef } & Pick<Props, 'onClose' | 'onSave'>) => {
  const [title, setTitle] = useState(editing.item.title);
  const [error, setError] = useState<string | undefined>();

  const submit = () => {
    if (!title.trim()) {
      setError('Enter a title.');
      return;
    }
    onSave(title);
  };

  return (
    <View style={styles.body}>
      <AppTextField
        label="Title"
        required
        icon={GalleryIcon}
        value={title}
        onChangeText={t => {
          setTitle(t);
          setError(undefined);
        }}
        error={error}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={submit}
      />
      <View style={styles.buttons}>
        <AppButton title="Cancel" variant="outline" onPress={onClose} style={styles.flex} />
        <AppButton title="Save" onPress={submit} style={styles.flex} />
      </View>
    </View>
  );
};

/** Small sheet to rename a photo / video */
const EditTitleSheet = ({ editing, onClose, onSave }: Props) => (
  <BottomSheet visible={!!editing} title="Edit title" onClose={onClose}>
    {editing ? <Form key={editing.item.id} editing={editing} onClose={onClose} onSave={onSave} /> : null}
  </BottomSheet>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4, gap: 18 },
  buttons: { flexDirection: 'row', gap: 12 },
});

export default EditTitleSheet;
