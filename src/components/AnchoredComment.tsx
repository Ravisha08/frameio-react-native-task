import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Comment } from '../types';
import { formatTime } from '../utils/helpers';

interface AnchoredCommentProps {
  comment: Comment;
  onPress: () => void;
}

export const AnchoredComment: React.FC<AnchoredCommentProps> = ({
  comment,
  onPress,
}) => {
  // Calculate position to ensure popup is visible within video bounds
  // Adjust position to keep popup within video area
  const x = Math.max(10, Math.min(comment.position?.x || 0, 150));
  const y = Math.max(10, Math.min(comment.position?.y || 0, 120));

  return (
    <View
      style={[
        styles.container,
        {
          left: x,
          top: y,
        },
      ]}
    >
      {/* Pin indicator */}
      <View style={styles.pinIndicator}>
        <Icon name="place" size={16} color="white" />
      </View>

      {/* Comment popup */}
      <View style={styles.commentPopup}>
        <View style={styles.avatarSmall}>
          <Icon name="person" size={16} color="#666" />
        </View>
        <Text style={styles.popupText}>{comment.text}</Text>
        <View style={styles.popupActions}>
          <View style={styles.timerContainer}>
            <Icon name="access-time" size={12} color="#666" />
            <Text style={styles.timerText}>
              {formatTime(comment.timestamp)}
            </Text>
            <Icon name="keyboard-arrow-down" size={10} color="#666" />
          </View>
          <TouchableOpacity style={styles.commentButton} onPress={onPress}>
            <Text style={styles.commentButtonText}>Comment</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 10,
    flexDirection: 'column',
    alignItems: 'flex-start',
    // height: 100,
  },
  pinIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  commentPopup: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
    width: 180,
    borderWidth: 2,

    minHeight: 80,
  },
  avatarSmall: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  popupText: {
    fontSize: 14,
    color: '#000',
    marginBottom: 12,
  },
  popupActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timerText: {
    fontSize: 12,
    color: '#666',
  },
  commentButton: {
    backgroundColor: '#8B4513',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  commentButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
