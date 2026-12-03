import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../../../core/theme/colors';
import { formatDate, todayISO } from '../../../../core/utils/dateUtils';
import { AppButton, BottomSheet } from '../../../../shared/components';
import { Certificate, initialsOf } from '../../model/certificate.types';

const GREEN = '#0B5D45';

interface Props {
  certificate: Certificate | null;
  onClose: () => void;
  onApprove: (c: Certificate) => void;
  onReject: (c: Certificate) => void;
  onDownload: (c: Certificate) => void;
  onCancel: (c: Certificate) => void;
}

/** Certificate preview sheet. Buttons depend on status: pending -> Reject / Approve, issued -> Cancel / Download. */
const CertificatePreview = ({ certificate: c, onClose, onApprove, onReject, onDownload, onCancel }: Props) => {
  const has = (action: string) => !!c?.actions.includes(action);
  let footer;
  if (c && (has('reject') || has('approve') || has('cancel') || has('download'))) {
    footer = (
      <>
        {has('reject') ? (
          <AppButton title="Reject" variant="danger" onPress={() => onReject(c)} style={styles.flex} />
        ) : null}
        {has('cancel') ? (
          <AppButton title="Cancel" variant="outline" onPress={() => onCancel(c)} style={styles.flex} />
        ) : null}
        {has('approve') ? <AppButton title="Approve" onPress={() => onApprove(c)} style={styles.flex} /> : null}
        {has('download') ? <AppButton title="Download" onPress={() => onDownload(c)} style={styles.flex} /> : null}
      </>
    );
  }

  return (
    <BottomSheet
      visible={c !== null}
      title={c ? `${c.course} · ${c.studentName}` : ''}
      onClose={onClose}
      footer={footer}
    >
      {c ? (
        <ScrollView contentContainerStyle={styles.body} bounces={false}>
          {c.status === 'pending' ? (
            <View style={styles.notice}>
              <Text style={styles.noticeText}>
                Preview only: the number and date are assigned when the certificate is issued.
              </Text>
            </View>
          ) : null}

          <View style={styles.paper}>
            <Text style={styles.brand}>SHARP</Text>
            <Text style={styles.kicker}>COMPLETION</Text>
            <Text style={styles.heading}>Certificate of Completion</Text>

            <View style={styles.badge}>
              <Text style={styles.badgeText}>{initialsOf(c.studentName)}</Text>
            </View>
            <Text style={styles.student}>{c.studentName}</Text>
            <Text style={styles.code}>{c.studentCode}</Text>

            <Text style={styles.text}>
              This is to certify that <Text style={styles.bold}>{c.studentName}</Text> has successfully
              completed the course “{c.course}”
              {c.score !== null ? ` with a score of ${c.score}%` : ''} on{' '}
              {formatDate(c.issuedOn ?? todayISO())}.
            </Text>

            <View style={styles.line} />
            <Text style={styles.number}>{c.number ?? 'Number assigned on approval'}</Text>
          </View>
        </ScrollView>
      ) : null}
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  notice: { backgroundColor: colors.primarySoft, borderRadius: 12, padding: 12 },
  noticeText: { fontSize: 12.5, lineHeight: 18, color: colors.primary, fontWeight: '600' },
  paper: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#9DB8B0',
    borderRadius: 6,
    padding: 22,
    gap: 6,
  },
  brand: { fontSize: 20, fontWeight: '900', color: GREEN, letterSpacing: 2 },
  kicker: { marginTop: 10, fontSize: 11, letterSpacing: 3, color: colors.textSecondary },
  heading: { fontSize: 24, fontWeight: '700', color: GREEN, textAlign: 'center' },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  badgeText: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  student: { fontSize: 26, fontWeight: '800', color: '#1A1A1A', marginTop: 6, textAlign: 'center' },
  code: { fontSize: 12, color: colors.textSecondary },
  text: { marginTop: 10, fontSize: 14, lineHeight: 21, color: '#333333', textAlign: 'center' },
  bold: { fontWeight: '800' },
  line: { height: 1, alignSelf: 'stretch', backgroundColor: '#D5E0DC', marginTop: 16 },
  number: { marginTop: 8, fontSize: 12.5, fontWeight: '700', color: colors.textSecondary },
});

export default CertificatePreview;
