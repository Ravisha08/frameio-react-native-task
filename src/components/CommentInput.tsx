import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Modal,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { formatTime } from '../utils/helpers';
import { DRAWING_COLORS } from '../utils/helpers';

interface CommentInputProps {
  currentTime: number;
  isDrawingMode: boolean;
  drawingColor: string;
  onAddComment: (text: string) => void;
  onToggleDrawingMode: () => void;
  onColorSelect: (color: string) => void;
  onVoiceRecord?: () => void;
}

export const CommentInput: React.FC<CommentInputProps> = ({
  currentTime,
  isDrawingMode,
  drawingColor,
  onAddComment,
  onToggleDrawingMode,
  onColorSelect,
  onVoiceRecord,
}) => {
  const [commentText, setCommentText] = useState('');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);

  const handleSubmit = () => {
    console.log('Comment submit pressed, text:', commentText);
    if (commentText.trim()) {
      onAddComment(commentText.trim());
      setCommentText('');
    }
  };

  const handleVoiceRecord = () => {
    if (isRecording) {
      // Stop recording
      setIsRecording(false);
      setRecordingDuration(0);
      if (onVoiceRecord) {
        onVoiceRecord();
      }
    } else {
      // Start recording
      setIsRecording(true);
      setRecordingDuration(0);
      // Simulate recording duration
      const interval = setInterval(() => {
        setRecordingDuration(prev => {
          if (prev >= 30) {
            // Max 30 seconds
            setIsRecording(false);
            clearInterval(interval);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <View style={styles.avatar}>
          <Icon name="person" size={20} color="#666" />
        </View>
        <TextInput
          style={styles.textInput}
          placeholder="Write your comment here"
          placeholderTextColor="#999"
          value={commentText}
          onChangeText={setCommentText}
          multiline
          maxLength={500}
        />
      </View>

      <View style={styles.inputControls}>
        <View style={styles.inputControlsLeft}>
          <View style={styles.recordingTimer}>
            <Icon name="access-time" size={12} color="#666" />
            <Text style={styles.timerText}>
              {isRecording
                ? `00:${recordingDuration.toString().padStart(2, '0')}`
                : formatTime(currentTime)}
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.editButton,
              isDrawingMode && styles.activeDrawingButton,
            ]}
            onPress={onToggleDrawingMode}
          >
            <Icon
              name="edit"
              size={16}
              color={isDrawingMode ? '#007AFF' : '#666'}
            />
          </TouchableOpacity>
          {/* Color Picker */}
          {isDrawingMode && (
            <View style={styles.colorPicker}>
              <TouchableOpacity
                style={[styles.colorOption, { backgroundColor: '#ff3333' }]}
                onPress={() => onColorSelect('#ff3333')}
              />
              <TouchableOpacity
                style={[styles.colorOption, { backgroundColor: '#00C851' }]}
                onPress={() => onColorSelect('#00C851')}
              />
            </View>
          )}
        </View>
        <TouchableOpacity
          style={[
            styles.finalCommentButton,
            !commentText.trim() && styles.disabledButton,
          ]}
          onPress={handleSubmit}
          disabled={!commentText.trim()}
        >
          <Text style={styles.finalCommentText}>Comment</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    paddingVertical: 8,
  },
  inputControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    justifyContent: 'space-between',
  },
  recordingTimer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timerText: {
    fontSize: 12,
    color: '#666',
  },
  editButton: {
    padding: 8,
  },
  activeDrawingButton: {
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
  },
  finalCommentButton: {
    backgroundColor: '#8B4513',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 8,
  },
  finalCommentText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  colorPicker: {
    flexDirection: 'row',
    gap: 8,
  },
  colorOption: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  inputControlsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
