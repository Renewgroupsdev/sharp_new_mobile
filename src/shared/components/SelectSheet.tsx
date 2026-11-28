import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../core/theme/colors';
import { CheckIcon } from '../icons/ActionIcons';
import AppButton from './AppButton';
import BottomSheet from './BottomSheet';

export interface SelectOption {
  value: string;
  label: string;
  /** Small grey text on the right, e.g. a count */
  hint?: string;
}

interface BaseProps {
  visible: boolean;
  title: string;
  options: SelectOption[];
  onClose: () => void;
}

interface SingleProps extends BaseProps {
  multi?: false;
  value: string;
  /** Tapping an option picks it and closes the sheet */
  onChange: (value: string) => void;
}

interface MultiProps extends BaseProps {
  multi: true;
  value: string[];
  /** Called with the ticked values when Apply is pressed */
  onChange: (value: string[]) => void;
}

type Props = SingleProps | MultiProps;

/** Bottom-sheet list: single choice (tap = pick) or multi choice (checkboxes + Apply) */
const SelectSheet = (props: Props) => {
  const { visible, title, options, onClose } = props;

  // Multi: edit a draft, only commit on Apply
  const [draft, setDraft] = useState<string[]>(props.multi ? props.value : []);
  useEffect(() => {
    if (visible && props.multi) {
      setDraft(props.value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const isSelected = (v: string) => (props.multi ? draft.includes(v) : props.value === v);

  const onPress = (v: string) => {
    if (props.multi) {
      setDraft(d => (d.includes(v) ? d.filter(x => x !== v) : [...d, v]));
    } else {
      props.onChange(v);
      onClose();
    }
  };

  const footer = props.multi ? (
    <>
      <AppButton title="Clear" variant="outline" onPress={() => setDraft([])} style={styles.flex} />
      <AppButton
        title={draft.length ? `Apply (${draft.length})` : 'Apply'}
        onPress={() => {
          props.onChange(draft);
          onClose();
        }}
        style={styles.flex}
      />
    </>
  ) : undefined;

  return (
    <BottomSheet visible={visible} title={title} onClose={onClose} footer={footer}>
      <ScrollView contentContainerStyle={styles.list} bounces={false}>
        {options.map(opt => {
          const selected = isSelected(opt.value);
          return (
            <Pressable
              key={opt.value}
              onPress={() => onPress(opt.value)}
              accessibilityRole={props.multi ? 'checkbox' : 'radio'}
              accessibilityState={props.multi ? { checked: selected } : { selected }}
              style={({ pressed }) => [
                styles.item,
                selected && styles.itemSelected,
                pressed && styles.pressed,
              ]}
            >
              {props.multi ? (
                <View style={[styles.box, selected && styles.boxOn]}>
                  {selected ? <CheckIcon color={colors.onPrimary} size={14} strokeWidth={3} /> : null}
                </View>
              ) : null}
              <Text style={[styles.label, selected && styles.labelSelected]} numberOfLines={2}>
                {opt.label}
              </Text>
              {opt.hint ? <Text style={styles.hint}>{opt.hint}</Text> : null}
              {!props.multi && selected ? (
                <CheckIcon color={colors.primary} size={20} strokeWidth={2.4} />
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingHorizontal: 12, paddingVertical: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  itemSelected: { backgroundColor: colors.primarySoft },
  pressed: { opacity: 0.7 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { flex: 1, fontSize: 15.5, color: colors.text },
  labelSelected: { fontWeight: '700', color: colors.primary },
  hint: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
});

export default SelectSheet;
