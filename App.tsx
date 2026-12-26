import { BottomSheet, BottomSheetView } from '@expo/ui/community/bottom-sheet';
import { useState } from 'react';
import { Button, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [contentWidth, setContentWidth] = useState<number | null>(null);
  const { width } = useWindowDimensions();

  return (
    <View style={styles.screen}>
      <Text>Window width: {Math.round(width)} dp</Text>
      <Button title="Open sheet" onPress={() => setIsOpen(true)} />
      {/* No snapPoints, so the sheet sizes to its content. */}
      <BottomSheet index={isOpen ? 0 : -1} enablePanDownToClose onClose={() => setIsOpen(false)}>
        <BottomSheetView>
          <View
            style={styles.content}
            onLayout={(event) => setContentWidth(event.nativeEvent.layout.width)}>
            <View style={styles.row}>
              <Text>Start of the row</Text>
              <Button title="Close" onPress={() => setIsOpen(false)} />
            </View>
            <View style={styles.paragraphRow}>
              <View style={styles.box} />
              <Text style={styles.paragraph}>
                A paragraph with flex: 1 beside a box. It is long enough to wrap onto several lines
                in a sheet of any width. END OF PARAGRAPH
              </Text>
            </View>
            <Text>
              Content width: {contentWidth == null ? '…' : Math.round(contentWidth)} dp
            </Text>
          </View>
        </BottomSheetView>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paragraphRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  box: {
    width: 40,
    height: 40,
    backgroundColor: 'gray',
  },
  paragraph: {
    flex: 1,
  },
});
