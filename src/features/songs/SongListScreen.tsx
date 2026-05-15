import { useCallback, useLayoutEffect, useState } from 'react';
import {
  ActionSheetIOS,
  FlatList,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Picker } from '@react-native-picker/picker';
import * as SplashScreen from 'expo-splash-screen';

import EmptyState from '../../components/EmptyState';
import ActiveBroadcastList from '../broadcasts/ActiveBroadcastList';
import type { RootStackParamList } from '../../navigation/types';
import useTheme from '../../theme/useTheme';
import { songCategories } from './songCategories';
import { filterSongs } from './songFilters';
import type { SongFilterCategory, SongWithBookmark } from './songTypes';
import useSongs from './useSongs';

type SongListScreenProps = NativeStackScreenProps<RootStackParamList, 'Cantusbuch'>;

const SongListScreen = ({ navigation }: SongListScreenProps) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<SongFilterCategory>('kõik');
  const { songs } = useSongs();
  const {
    theme: { palette, sizing },
  } = useTheme();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
      headerTitle: '',
    });
  }, [navigation]);

  const [fontsLoaded] = useFonts({ Inter_600SemiBold });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) await SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  const filteredSongs = filterSongs(songs, search, category);
  const selectedCategoryLabel = songCategories.find(({ value }) => value === category)?.label;

  const openCategoryPicker = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { cancelButtonIndex: 0, options: songCategories.map(({ label }) => label) },
        (buttonIndex) => {
          setCategory(songCategories[buttonIndex].value);
        },
      );
    }
  };

  const renderItem = ({ item }: { item: SongWithBookmark }) => (
    <TouchableOpacity
      style={{
        marginBottom: sizing.spacing(1),
        paddingVertical: sizing.spacing(1),
        paddingHorizontal: sizing.spacing(2),
        gap: sizing.spacing(1),
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: palette.background,
      }}
      onPress={() => navigation.navigate('Song', { slug: item.slug })}
    >
      <Text
        style={{
          flex: 1,
          fontSize: sizing.fontSize(18),
          fontFamily: 'Inter_600SemiBold',
          color: palette.textPrimary,
        }}
      >
        {item.title}
      </Text>
      {item.chords ? (
        <Icon name="guitar-acoustic" color={palette.primary} size={sizing.fontSize(18)} />
      ) : null}
      {item.bookmarked ? (
        <Icon name="heart" color={palette.primary} size={sizing.fontSize(18)} />
      ) : null}
    </TouchableOpacity>
  );

  return (
    <View
      style={{ paddingTop: sizing.spacing(7), flex: 1, backgroundColor: palette.background }}
      onLayout={onLayoutRootView}
    >
      <View
        style={{
          paddingVertical: sizing.spacing(1),
          paddingHorizontal: sizing.spacing(2),
          display: 'flex',
          flexDirection: 'column',
          gap: sizing.spacing(2),
        }}
      >
        <View
          style={{
            paddingVertical: sizing.spacing(1),
            paddingHorizontal: sizing.spacing(2),
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#F2F5FA',
            borderWidth: 1,
            borderColor: '#D8DEE8',
            borderRadius: sizing.radius,
          }}
        >
          <Icon style={{ padding: 10 }} name="magnify" size={20} color={palette.textPrimary} />
          <TextInput
            style={{ flex: 1 }}
            onChangeText={setSearch}
            value={search}
            placeholder="Otsi laulu..."
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Icon
                style={{ padding: 10 }}
                name="close-circle-outline"
                size={20}
                color={palette.textPrimary}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
          {Platform.OS === 'ios' ? (
            <TouchableOpacity
              onPress={openCategoryPicker}
              style={{
                height: 40,
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <Text style={{ color: palette.primary, fontSize: sizing.fontSize(20) }}>
                {selectedCategoryLabel}
              </Text>
              <Icon name="arrow-expand-vertical" color={palette.primary} size={24} />
            </TouchableOpacity>
          ) : (
            <Picker
              selectedValue={category}
              onValueChange={(itemValue) => setCategory(itemValue)}
              style={{ flex: 1, color: palette.primary }}
            >
              {songCategories.map(({ label, value }) => (
                <Picker.Item key={value} label={label} value={value} />
              ))}
            </Picker>
          )}
          <TouchableOpacity
            style={{
              width: 40,
              height: 40,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onPress={() => setCategory(category === 'lemmikud' ? 'kõik' : 'lemmikud')}
          >
            <Icon
              name={category === 'lemmikud' ? 'heart' : 'heart-outline'}
              color={palette.primary}
              size={24}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ActiveBroadcastList />

      <FlatList
        data={filteredSongs}
        renderItem={renderItem}
        keyExtractor={(item) => item.slug}
        ListEmptyComponent={
          <EmptyState
            title="Laule ei leitud"
            message="Muuda otsingut või vali teine kategooria."
          />
        }
      />
    </View>
  );
};

export default SongListScreen;
