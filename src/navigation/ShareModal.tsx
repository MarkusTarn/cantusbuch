import { Button, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from './types';

type ShareModalProps = NativeStackScreenProps<RootStackParamList, 'ShareModal'>;

const ShareModal = ({ navigation }: ShareModalProps) => {
  navigation.setOptions({
    title: '',
    headerShown: false,
  });

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 30 }}>This is a modal!</Text>
      <Button onPress={() => navigation.goBack()} title="Dismiss" />
    </View>
  );
};

export default ShareModal;
