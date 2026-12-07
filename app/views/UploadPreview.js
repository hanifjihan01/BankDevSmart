import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal, NativeModules, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function UploadPreview({ preview, onClose, onUse }) {
  const { file, label, reviewOnly } = preview;
  const isPdf = file.kind === 'document';
  const renderPdf = isPdf && !file.source;
  const [page, setPage] = useState(0);
  const [renderedPage, setRenderedPage] = useState(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!renderPdf) return undefined;
    let current = true;
    const renderer = NativeModules.BankPdfPreview;
    if (!renderer) {
      setError(true);
      return undefined;
    }
    renderer.renderPage(file.uri ?? null, page)
      .then(result => { if (current) setRenderedPage(result); })
      .catch(() => { if (current) setError(true); });
    return () => { current = false; };
  }, [renderPdf, file.uri, page]);

  const changePage = offset => {
    setPage(page + offset);
    setRenderedPage(null);
  };
  const ready = !error && (renderPdf ? !!renderedPage : imageLoaded);
  const image = renderPdf ? (renderedPage && { uri: renderedPage.uri }) : file.source ?? { uri: file.uri };

  return (
    <Modal animationType="slide" visible onRequestClose={onClose}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <View style={styles.heading}>
            <Text style={styles.title}>{label}</Text>
            <Text numberOfLines={1} style={styles.subtitle}>{file.name}</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.close} accessibilityRole="button" accessibilityLabel="Tutup pratinjau">
            <Text style={styles.closeText}>×</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.preview}>
          {!error && image && <Image source={image} style={styles.image} resizeMode="contain" accessibilityLabel={label} onLoad={() => setImageLoaded(true)} onError={() => setError(true)} />}
          {!ready && !error && <ActivityIndicator color="#1456a0" style={styles.loading} accessibilityLabel="Memuat pratinjau" />}
          {error && <Text style={styles.error}>Pratinjau tidak dapat dibuka. Tutup dan pilih file lain.</Text>}
        </View>
        {isPdf && renderedPage && !error && (
          <View style={styles.pages}>
            <TouchableOpacity onPress={() => changePage(-1)} disabled={page === 0} accessibilityRole="button" style={[styles.nav, page === 0 && styles.disabled]}>
              <Text style={styles.navText}>Sebelumnya</Text>
            </TouchableOpacity>
            <Text style={styles.subtitle}>{page + 1} / {renderedPage.pageCount}</Text>
            <TouchableOpacity onPress={() => changePage(1)} disabled={page + 1 === renderedPage.pageCount} accessibilityRole="button" style={[styles.nav, page + 1 === renderedPage.pageCount && styles.disabled]}>
              <Text style={styles.navText}>Berikutnya</Text>
            </TouchableOpacity>
          </View>
        )}
        {!reviewOnly && <View style={styles.footer}>
          <TouchableOpacity onPress={onUse} disabled={!ready} accessibilityRole="button" style={[styles.use, !ready && styles.disabled]}>
            <Text style={styles.useText}>{isPdf ? 'GUNAKAN DOKUMEN' : 'GUNAKAN FOTO'}</Text>
          </TouchableOpacity>
        </View>}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', paddingTop: 24 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  heading: { flex: 1 },
  title: { fontSize: 20, color: '#25243a', fontWeight: '700' },
  subtitle: { fontSize: 13, color: '#526681', marginTop: 2 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 28, color: '#1456a0' },
  preview: { flex: 1, marginHorizontal: 16, marginVertical: 8, borderRadius: 14, backgroundColor: '#eef4fa', justifyContent: 'center', overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  loading: { position: 'absolute', alignSelf: 'center' },
  error: { textAlign: 'center', padding: 16, color: '#9e2920' },
  pages: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 16 },
  nav: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  navText: { color: '#1456a0', fontWeight: '600' },
  disabled: { opacity: 0.45 },
  footer: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 },
  use: { backgroundColor: '#1456a0', minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  useText: { color: '#fff', fontWeight: '800' },
});
