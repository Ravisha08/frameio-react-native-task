import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Comment } from '../types';
import { formatTime } from '../utils/helpers';

interface VideoCommentOverlayProps {
  comments: Comment[];
  currentTime: number;
  onTimestampPress: (timestamp: number) => void;
}

export const VideoCommentOverlay: React.FC<VideoCommentOverlayProps> = ({
  comments,
  currentTime,
  onTimestampPress,
}) => {
  // Filter comments that should be visible at current time (within 2 seconds)
  const visibleComments = comments.filter(
    comment => Math.abs(comment.timestamp - currentTime) <= 2,
  );

  return (
    <View style={styles.container}>
      {visibleComments.map(comment => (
        <TouchableOpacity
          key={comment.id}
          style={[
            styles.commentBubble,
            {
              left: comment.position?.x || Math.random() * 200 + 50,
              top: comment.position?.y || Math.random() * 100 + 50,
            },
          ]}
          onPress={() => onTimestampPress(comment.timestamp)}
        >
          <View style={styles.bubbleContent}>
            <View style={styles.avatar}>
              <Icon name="person" size={12} color="#666" />
            </View>
            <View style={styles.commentInfo}>
              <Text style={styles.timestampText}>
                {formatTime(comment.timestamp)}
              </Text>
              <Text style={styles.commentPreview} numberOfLines={2}>
                {comment.text}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'box-none',
  },
  commentBubble: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 8,
    maxWidth: 150,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  bubbleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  avatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentInfo: {
    flex: 1,
  },
  timestampText: {
    fontSize: 10,
    color: '#00C851',
    fontWeight: '600',
    marginBottom: 2,
  },
  commentPreview: {
    fontSize: 11,
    color: '#333',
    lineHeight: 14,
  },
});
