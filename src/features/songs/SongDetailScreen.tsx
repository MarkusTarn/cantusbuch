import { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Poppins_500Medium, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import * as SplashScreen from 'expo-splash-screen';

import EmptyState from '../../components/EmptyState';
import { sendSongNotification } from '../../notifications/notifications';
import type { RootStackParamList } from '../../navigation/types';
import useSongs from './useSongs';

type SongDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'Song'>;

const SongDetailScreen = ({ navigation, route }: SongDetailScreenProps) => {
  const { getSongData, toggleFavourite } = useSongs();
  const { slug } = route.params;
  const song = getSongData(slug);

  navigation.setOptions({
    title: '',
    headerLeft: () => (
      <TouchableOpacity style={styles.navigationButton} onPress={() => navigation.goBack()}>
        <Icon name="chevron-left" size={32} />
      </TouchableOpacity>
    ),
    headerRight: () =>
      song ? (
        <View style={styles.navigationButtons}>
          <TouchableOpacity
            style={styles.navigationButton}
            onPress={() => sendSongNotification(slug, song.title)}
          >
            <Icon name="podcast" size={32} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.navigationButton} onPress={() => toggleFavourite(slug)}>
            <Icon name={song.bookmarked ? 'bookmark-remove' : 'bookmark-plus'} size={32} />
          </TouchableOpacity>
        </View>
      ) : null,
  });

  const [fontsLoaded] = useFonts({ Poppins_500Medium, Poppins_600SemiBold, Inter_600SemiBold });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) await SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  if (!song) {
    return (
      <View style={styles.notFoundContainer} onLayout={onLayoutRootView}>
        <EmptyState title="Laulu ei leitud" message="See link ei vasta ühelegi laulikusse salvestatud laulule." />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} onLayout={onLayoutRootView}>
      <Text style={styles.title}>{song.title}</Text>
      {song.author ? <Text style={styles.author}>{song.author}</Text> : null}
      <Text style={styles.lyrics}>{song.lyrics}</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  navigationButtons: {
    display: 'flex',
    flexDirection: 'row',
    gap: 4,
  },
  navigationButton: {
    paddingHorizontal: 10,
    color: '#16324F',
  },
  container: {
    paddingHorizontal: 32,
    paddingVertical: 32,
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    backgroundColor: '#FFFFFF',
  },
  notFoundContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 20,
    fontFamily: 'Poppins_600SemiBold',
    color: '#8E7CC3',
  },
  author: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: 'Inter_600SemiBold',
    color: '#666666',
  },
  lyrics: {
    marginTop: 32,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Poppins_500Medium',
  },
});

export default SongDetailScreen;
