import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import Header from '../../components/Header';
import Avatar from '../../components/Avatar';
import Icon from '../../components/Icon';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { postApi, uploadApi } from '../../api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function CreatePostScreen({ navigation }) {
  const { currentUser } = useAuth();
  const { triggerFeedRefresh } = useApp();

  const [content, setContent] = useState('');
  const [images, setImages] = useState([]); // Array of Cloudinary/image URLs
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handlePickImages = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permission Denied', 'Permission to access photo gallery is required.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setUploadingImage(true);

        for (const asset of result.assets) {
          try {
            const base64Data = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
            const uploadRes = await uploadApi.uploadImage(base64Data);
            if (uploadRes.success && uploadRes.data?.url) {
              setImages((prev) => [...prev, uploadRes.data.url]);
            } else {
              setImages((prev) => [...prev, asset.uri]);
            }
          } catch (uploadErr) {
            console.warn('Upload error for image asset:', uploadErr);
            setImages((prev) => [...prev, asset.uri]);
          }
        }
      }
    } catch (e) {
      console.error('Error picking images:', e);
      Alert.alert('Error', 'Failed to pick images');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handlePost = async () => {
    if (!content.trim() && images.length === 0) {
      Alert.alert('Empty Post', 'Please write something or attach an image.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await postApi.createPost({
        content: content.trim(),
        images,
      });

      if (res.success) {
        triggerFeedRefresh();
        Alert.alert('Post Published', 'Your clinical update has been published.', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      }
    } catch (error) {
      console.error('Post creation error:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to create post');
    } finally {
      setSubmitting(false);
    }
  };

  const hasImages = images.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="Create post"
        showBack
        onBackPress={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Doctor Header Section */}
          <View style={styles.authorSection}>
            <Avatar
              uri={currentUser?.profileImageUrl}
              name={currentUser?.fullName || 'Doctor'}
              size={48}
            />
            <View style={styles.authorInfo}>
              <Text style={[typography.h3, styles.authorName]}>
                {currentUser?.fullName || 'Dr. Medical Professional'}
              </Text>
              <Text style={[typography.caption, styles.authorSpecialty]}>
                {currentUser?.occupation || 'Specialist'}
              </Text>
            </View>
          </View>

          {/* Multiline Text Input */}
          <TextInput
            style={styles.contentInput}
            placeholder="What do you want to talk about?"
            placeholderTextColor={colors.textSecondary}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />

          {/* State #11: When NO images attached -> Show Add Image Action Button */}
          {!hasImages && (
            <TouchableOpacity
              style={styles.addImageHeroButton}
              onPress={handlePickImages}
              activeOpacity={0.8}
              disabled={uploadingImage}
            >
              {uploadingImage ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <>
                  <Icon name="image" size={24} color={colors.primary} />
                  <Text style={styles.addImageButtonText}>Add Photos / Clinical Images</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {/* State #12: When images ARE attached -> Gallery Preview + Thumbnail Picker Strip */}
          {hasImages && (
            <View style={styles.galleryContainer}>
              <Text style={styles.galleryLabel}>Attached Images ({images.length})</Text>

              {/* Main horizontal preview carousel */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.mainGalleryScroll}
              >
                {images.map((imgUrl, idx) => (
                  <View key={idx} style={styles.mainImageWrapper}>
                    <Image
                      source={{ uri: imgUrl }}
                      style={styles.mainImage}
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      style={styles.removeImageBadge}
                      onPress={() => handleRemoveImage(idx)}
                      activeOpacity={0.8}
                    >
                      <Icon name="close" size={14} color={colors.white} />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>

              {/* Thumbnail Strip Picker Row (4 thumbnails + Add-More button) */}
              <View style={styles.thumbnailStrip}>
                {images.slice(0, 4).map((thumbUrl, idx) => (
                  <View key={idx} style={styles.thumbnailWrapper}>
                    <Image
                      source={{ uri: thumbUrl }}
                      style={styles.thumbnailImage}
                      resizeMode="cover"
                    />
                  </View>
                ))}

                <TouchableOpacity
                  style={styles.addMoreThumbnailBtn}
                  onPress={handlePickImages}
                  disabled={uploadingImage}
                  activeOpacity={0.8}
                >
                  {uploadingImage ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <>
                      <Icon name="plus" size={20} color={colors.primaryDark} />
                      <Text style={styles.addMoreText}>Add</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Sticky Bottom Post Button */}
        <View style={styles.footer}>
          <Button
            title="Post"
            onPress={handlePost}
            loading={submitting}
            disabled={!content.trim() && images.length === 0}
            size="large"
            style={styles.postButton}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  authorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  authorInfo: {
    marginLeft: 12,
  },
  authorName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  authorSpecialty: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  contentInput: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textPrimary,
    minHeight: 140,
    marginBottom: 20,
  },
  addImageHeroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#B2E5E5',
    borderStyle: 'dashed',
    gap: 10,
    marginTop: 10,
  },
  addImageButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  galleryContainer: {
    marginTop: 10,
  },
  galleryLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  mainGalleryScroll: {
    gap: 12,
    marginBottom: 16,
  },
  mainImageWrapper: {
    position: 'relative',
  },
  mainImage: {
    width: SCREEN_WIDTH * 0.75,
    height: 200,
    borderRadius: 12,
    backgroundColor: colors.surfaceWarm,
  },
  removeImageBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnailStrip: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  thumbnailWrapper: {
    width: 60,
    height: 60,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  addMoreThumbnailBtn: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: colors.surfaceWarm,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addMoreText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryDark,
    marginTop: 2,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  postButton: {
    width: '100%',
  },
});
