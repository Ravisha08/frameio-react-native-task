import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { formatTime } from '../utils/helpers';
import { Pencil } from '../assets/svgPath';

interface DynamicCommentBoxProps {
  currentTime: number;
  initialPosition?: { x: number; y: number };
  onAddComment: (text: string, position: { x: number; y: number }) => void;
  onCancel: () => void;
}

export const DynamicCommentBox: React.FC<DynamicCommentBoxProps> = ({
  currentTime,
  initialPosition,
  onAddComment,
  onCancel,
}) => {
  console.log('DynamicCommentBox rendered with position:', initialPosition);
  const [commentText, setCommentText] = useState('');
  // Position is fixed at the tapped location - no longer draggable
  const position = initialPosition || { x: 50, y: 100 };

  const handleSubmit = () => {
    if (commentText.trim()) {
      onAddComment(commentText.trim(), position);
      setCommentText('');
    }
  };

  console.log('DynamicCommentBox rendering at position:', position);
  console.log('DynamicCommentBox is visible:', true);

  return (
    <View style={[styles.container, { left: position.x, top: position.y }]}>
      <View style={styles.commentBox}>
        <View style={styles.commentInput}>
          <Icon name="person" size={16} color="#666" />
          <TextInput
            style={styles.textInput}
            placeholder="Add your comment..."
            placeholderTextColor="#999"
            value={commentText}
            onChangeText={setCommentText}
            multiline
            autoFocus
            maxLength={200}
          />
        </View>
        <View style={styles.timestampCommentContainer}>
          <View style={styles.timestampContainer}>
            <Icon name="access-time" size={14} color="#666" />
            <Text style={styles.timestamp}>{formatTime(currentTime)}</Text>
          </View>
          <TouchableOpacity
            style={[
              styles.submitButton,
              !commentText.trim() && styles.disabledButton,
            ]}
            onPress={handleSubmit}
            disabled={!commentText.trim()}
          >
            <Text style={styles.submitText}>Comment</Text>
          </TouchableOpacity>
        </View>
        {/* Header with drag handle */}
        {/* <View style={styles.header}>
          <View style={styles.dragHandle}>
            {/* <View style={styles.dragLine} />
            <View style={styles.dragLine} />
            <View style={styles.dragLine} /> 
          </View>
          <Text style={styles.timestamp}>{formatTime(currentTime)}</Text>
          <TouchableOpacity onPress={onCancel} style={styles.closeButton}>
            <Icon name="close" size={16} color="#666" />
          </TouchableOpacity>
        </View> */}

        {/* Comment input */}
        {/* <TextInput
          style={styles.textInput}
          placeholder="Add your comment..."
          placeholderTextColor="#999"
          value={commentText}
          onChangeText={setCommentText}
          multiline
          autoFocus
          maxLength={200}
        /> */}

        {/* Action buttons */}
        {/* <View style={styles.actions}>
          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.submitButton,
              !commentText.trim() && styles.disabledButton,
            ]}
            onPress={handleSubmit}
            disabled={!commentText.trim()}
          >
            <Text style={styles.submitText}>Add Comment</Text>
          </TouchableOpacity>
        </View> */}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 1000,
  },
  commentBox: {
    backgroundColor: 'white', // Bright red for visibility
    borderRadius: 8,
    // padding: 12,
    paddingHorizontal: 8,
    height: 70,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
    borderColor: '#e0e0e0',
    width: 180,

    // borderColor: '#00C851',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dragHandle: {
    flexDirection: 'row',
    gap: 2,
  },
  dragLine: {
    width: 3,
    height: 3,
    backgroundColor: '#ccc',
    borderRadius: 1.5,
  },
  timestamp: {
    fontSize: 10,
    color: '#604800',
    fontWeight: '400',
  },
  closeButton: {
    padding: 4,
  },
  textInput: {
    fontSize: 12,
    color: '#333',
    minHeight: 40,
    textAlignVertical: 'top',
    alignSelf: 'center',
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  cancelText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  submitButton: {
    // flex: 1,
    borderRadius: 4,
    backgroundColor: '#604800',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  submitText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  commentInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  timestampContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 0.5,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  timestampCommentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'space-between',
    marginBottom: 8,
  },
});
