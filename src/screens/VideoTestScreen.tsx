import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { VideoPlayer } from '../components/VideoPlayer';
import { DrawingCanvas } from '../components/DrawingCanvas';
import { CommentList } from '../components/CommentList';
import { CommentInput } from '../components/CommentInput';
import { DynamicCommentBox } from '../components/DynamicCommentBox';
import { Comment, DrawingPath, VideoState } from '../types';
import {
  saveComments,
  loadComments,
  saveDrawings,
  loadDrawings,
} from '../services/storage';
import { generateId, DEFAULT_DRAWING_COLOR } from '../utils/helpers';

const { width: screenWidth } = Dimensions.get('window');

export const VideoTestScreen: React.FC = () => {
  const [videoState, setVideoState] = useState<VideoState>({
    currentTime: 0,
    duration: 0,
    isPlaying: false,
    isFullscreen: false,
  });

  // Drawing features from DrawingTestScreen
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [selectedColor, setSelectedColor] = useState(DEFAULT_DRAWING_COLOR);
  const [drawings, setDrawings] = useState<DrawingPath[]>([]);
  const [clearCountdown, setClearCountdown] = useState(0);

  // Comment features from CommentTestScreen
  const [comments, setComments] = useState<Comment[]>([]);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Anchor features from AnchorTestScreen
  const [isAnchoredCommentMode, setIsAnchoredCommentMode] = useState(false);
  const [showDynamicCommentBox, setShowDynamicCommentBox] = useState(false);
  const [waitingForVideoTap, setWaitingForVideoTap] = useState(false);
  const [commentBoxPosition, setCommentBoxPosition] = useState({
    x: 50,
    y: 100,
  });

  // State for anchor dot indicators (multiple dots for multiple comments)
  const [anchorDots, setAnchorDots] = useState<
    Array<{
      id: string;
      position: { x: number; y: number };
      timestamp: number;
    }>
  >([]);

  // State for temporary dot (shows while typing comment)
  const [temporaryDot, setTemporaryDot] = useState<{
    position: { x: number; y: number };
    timestamp: number;
  } | null>(null);

  const videoSource = {
    uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  };

  // Load data on mount
  useEffect(() => {
    loadData();
    addSampleComments();

    // Start video after delay
    const timer = setTimeout(() => {
      setVideoState(prev => ({ ...prev, isPlaying: true }));
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Auto-clear countdown from DrawingTestScreen
  useEffect(() => {
    if (clearCountdown > 0) {
      const timer = setTimeout(() => {
        setClearCountdown(prev => prev - 1);
      }, 1000);

      return () => clearTimeout(timer);
    } else if (clearCountdown === 0 && drawings.length > 0) {
      setDrawings([]);
      saveDrawings([]);
    }
  }, [clearCountdown, drawings.length]);

  // Monitor video time to show/hide anchor dots and temporary dot based on current timestamp
  useEffect(() => {
    if (temporaryDot) {
      const timeDifference = Math.abs(
        videoState.currentTime - temporaryDot.timestamp,
      );
      // Hide temporary dot if video is more than 2 seconds away from the timestamp
      if (timeDifference > 2) {
        console.log('Hiding temporary dot - video moved past timestamp');
        setTemporaryDot(null);
      }
    }
  }, [videoState.currentTime, temporaryDot]);

  const loadData = async () => {
    const loadedComments = await loadComments();
    const loadedDrawings = await loadDrawings();

    // Ensure all loaded comments have isNew: false
    const commentsWithIsNew = loadedComments.map(comment => ({
      ...comment,
      isNew: false,
      replies: comment.replies?.map(reply => ({
        ...reply,
        isNew: false,
      })),
    }));

    setComments(commentsWithIsNew);
    setDrawings(loadedDrawings);
  };

  const addSampleComments = () => {
    const sampleComments: Comment[] = [
      {
        id: generateId(),
        text: '00:19 I think you forgot to change this one',
        timestamp: 19,
        author: 'Noah Green',
        createdAt: new Date(),
        isNew: false, // Existing comment
        replies: [
          {
            id: generateId(),
            text: 'Yeah, I think so too.',
            timestamp: 0,
            author: 'Amina Grace',
            createdAt: new Date(),
            isNew: false, // Existing reply
          },
        ],
      },
      {
        id: generateId(),
        text: '00:45 This looks great!',
        timestamp: 45,
        author: 'Alex Johnson',
        createdAt: new Date(),
        isNew: false, // Existing comment
      },
    ];
    setComments(sampleComments);
    saveComments(sampleComments);
  };

  // Video controls
  const handlePlayPause = () => {
    setVideoState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  };

  const handleTimeUpdate = (time: number) => {
    setVideoState(prev => ({ ...prev, currentTime: time }));
  };

  const handleDurationChange = (duration: number) => {
    setVideoState(prev => ({ ...prev, duration }));
  };

  const handleFullscreenToggle = () => {
    setVideoState(prev => ({ ...prev, isFullscreen: !prev.isFullscreen }));
  };

  const handleSeek = (time: number) => {
    setVideoState(prev => ({ ...prev, currentTime: time }));
  };

  // Drawing features from DrawingTestScreen
  const handleDrawingComplete = (newPath: DrawingPath) => {
    const updatedDrawings = [...drawings, newPath];
    setDrawings(updatedDrawings);
    saveDrawings(updatedDrawings);

    // Start countdown for auto-clear
    setClearCountdown(3);
  };

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
  };

  const toggleDrawingMode = () => {
    setIsDrawingMode(!isDrawingMode);
    setIsAnchoredCommentMode(false); // Disable anchor mode when drawing
  };

  const clearAllDrawings = () => {
    Alert.alert(
      'Clear Drawings',
      'Are you sure you want to delete all drawings?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            setDrawings([]);
            saveDrawings([]);
            setClearCountdown(0);
          },
        },
      ],
    );
  };

  // Comment features from CommentTestScreen
  const handleAddComment = async (text: string) => {
    const newComment: Comment = {
      id: generateId(),
      text,
      timestamp: videoState.currentTime,
      author: 'You',
      createdAt: new Date(),
      isNew: true, // New comment
    };

    const updatedComments = [...comments, newComment];
    setComments(updatedComments);
    await saveComments(updatedComments);
  };

  const handleReply = (commentId: string) => {
    setReplyingTo(commentId);
  };

  const handleSendReply = async () => {
    if (!replyText.trim() || !replyingTo) return;

    const reply: Comment = {
      id: generateId(),
      text: replyText.trim(),
      author: 'You',
      timestamp: videoState.currentTime,
      createdAt: new Date(),
      isNew: true, // New reply
    };

    const updatedComments = comments.map(comment => {
      if (comment.id === replyingTo) {
        return {
          ...comment,
          replies: [...(comment.replies || []), reply],
        };
      }
      return comment;
    });

    setComments(updatedComments);
    await saveComments(updatedComments);
    setReplyText('');
    setReplyingTo(null);
  };

  const handleCancelReply = () => {
    setReplyText('');
    setReplyingTo(null);
  };

  const handleSeekToComment = (timestamp: number) => {
    console.log('Seeking to timestamp:', timestamp);
    // Pause video first to avoid conflicts
    setVideoState(prev => ({
      ...prev,
      isPlaying: false,
    }));

    // Use a small delay to ensure video is paused before seeking
    setTimeout(() => {
      handleSeek(timestamp);
    }, 100);
  };

  // Anchor features from AnchorTestScreen
  const handleAnchoredCommentPress = () => {
    console.log('=== ANCHOR BUTTON PRESSED ===');
    if (isAnchoredCommentMode) {
      // Cancel comment mode
      setIsAnchoredCommentMode(false);
      setShowDynamicCommentBox(false);
      setWaitingForVideoTap(false);
      // Keep permanent anchor dots, only clear temporary ones if any
    } else {
      // Enter comment mode
      setIsAnchoredCommentMode(true);
      setWaitingForVideoTap(true);
      setShowDynamicCommentBox(false);
      setVideoState(prev => ({ ...prev, isPlaying: false }));
    }
  };

  const handleVideoPress = (event: any) => {
    if (!waitingForVideoTap) return;

    const { locationX, locationY } = event.nativeEvent;
    console.log('Video tapped at:', { locationX, locationY });

    // Adjust position to keep popup within video bounds
    const videoWidth = screenWidth - 40; // Account for margins
    const videoHeight = 240;
    const popupWidth = 120;
    const popupHeight = 60;

    let adjustedX = locationX;
    let adjustedY = locationY;

    // Keep popup within video bounds
    if (adjustedX + popupWidth > videoWidth) {
      adjustedX = videoWidth - popupWidth - 10;
    }
    if (adjustedY + popupHeight > videoHeight) {
      adjustedY = videoHeight - popupHeight - 10;
    }
    if (adjustedX < 10) adjustedX = 10;
    if (adjustedY < 10) adjustedY = 10;

    setCommentBoxPosition({ x: adjustedX, y: adjustedY });
    setShowDynamicCommentBox(true);
    setWaitingForVideoTap(false);

    // Show temporary dot 8 pixels away from comment box
    const dotX = adjustedX - 8; // 8 pixels to the left of comment box
    const dotY = adjustedY - 8; // 8 pixels above comment box

    setTemporaryDot({
      position: { x: dotX, y: dotY },
      timestamp: videoState.currentTime,
    });
  };

  const handleDynamicCommentAdd = async (
    text: string,
    position: { x: number; y: number },
  ) => {
    const newComment: Comment = {
      id: generateId(),
      text,
      timestamp: videoState.currentTime,
      author: 'You',
      createdAt: new Date(),
      isAnchored: true,
      position: position,
      isNew: true, // New anchored comment
    };

    const updatedComments = [...comments, newComment];
    setComments(updatedComments);
    await saveComments(updatedComments);

    // Convert temporary dot to permanent anchor dot with 8-pixel spacing
    const dotX = position.x - 8; // 8 pixels to the left of comment box
    const dotY = position.y - 8; // 8 pixels above comment box

    const commentDot = {
      id: generateId(),
      position: { x: dotX, y: dotY },
      timestamp: videoState.currentTime,
    };
    setAnchorDots(prev => [...prev, commentDot]);
    // Keep temporary dot visible until video moves away from timestamp

    // Exit comment mode
    setIsAnchoredCommentMode(false);
    setShowDynamicCommentBox(false);
    setWaitingForVideoTap(false);
  };

  const handleDynamicCommentCancel = () => {
    setIsAnchoredCommentMode(false);
    setShowDynamicCommentBox(false);
    setWaitingForVideoTap(false);
    setTemporaryDot(null); // Clear temporary dot when canceling
  };

  const handleVoiceRecord = () => {
    console.log('Voice recording completed');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Nothing 14 Launch</Text>

      {/* Video Player */}
      <View style={styles.videoWrapper}>
        <TouchableOpacity
          onPress={handleVideoPress}
          style={styles.videoTouchable}
          activeOpacity={1}
        >
          <VideoPlayer
            source={videoSource}
            isPlaying={videoState.isPlaying}
            currentTime={videoState.currentTime}
            duration={videoState.duration}
            isFullscreen={videoState.isFullscreen}
            isAnchoredCommentMode={isAnchoredCommentMode}
            onPlayPause={handlePlayPause}
            onTimeUpdate={handleTimeUpdate}
            onDurationChange={handleDurationChange}
            onFullscreenToggle={handleFullscreenToggle}
            onAnchoredCommentPress={handleAnchoredCommentPress}
            onSeek={handleSeek}
          />
        </TouchableOpacity>

        {/* Drawing Canvas Overlay */}
        {isDrawingMode && (
          <DrawingCanvas
            isDrawingMode={isDrawingMode}
            drawingColor={selectedColor}
            onDrawingComplete={handleDrawingComplete}
            existingDrawings={drawings}
          />
        )}

        {/* Dynamic Comment Box */}
        {showDynamicCommentBox && (
          <DynamicCommentBox
            initialPosition={commentBoxPosition}
            currentTime={videoState.currentTime}
            onAddComment={handleDynamicCommentAdd}
            onCancel={handleDynamicCommentCancel}
          />
        )}

        {/* Permanent Anchor Dot Indicators - shows dots for submitted comments */}
        {anchorDots
          .filter(dot => {
            const timeDifference = Math.abs(
              videoState.currentTime - dot.timestamp,
            );
            return timeDifference <= 2; // Show dots within 2 seconds of current time
          })
          .map(dot => (
            <View
              key={dot.id}
              style={[
                styles.anchorDotIndicator,
                {
                  left: dot.position.x,
                  top: dot.position.y,
                },
              ]}
            >
              <Text style={styles.debugText}>DOT</Text>
            </View>
          ))}

        {/* Temporary Anchor Dot - shows while typing comment and within 2 seconds of timestamp */}
        {temporaryDot &&
          (() => {
            const timeDifference = Math.abs(
              videoState.currentTime - temporaryDot.timestamp,
            );
            return timeDifference <= 2; // Show temporary dot within 2 seconds of current time
          })() && (
            <View
              style={[
                styles.temporaryDotIndicator,
                {
                  left: temporaryDot.position.x,
                  top: temporaryDot.position.y,
                },
              ]}
            >
              <Text style={styles.debugText}>TEMP</Text>
            </View>
          )}
      </View>

      {/* Anchored Comment Mode Indicator */}
      {waitingForVideoTap && (
        <View style={styles.anchoredModeIndicator}>
          <Text style={styles.anchoredModeText}>
            Tap anywhere on video to place comment
          </Text>
        </View>
      )}

      {/* Comments Section */}
      <View style={styles.commentsSection}>
        <CommentList
          comments={comments}
          currentTime={videoState.currentTime}
          onSeekToComment={handleSeekToComment}
          onReply={handleReply}
        />
      </View>

      {/* Reply Input Section */}
      {replyingTo && (
        <View style={styles.replyInputWrapper}>
          <View style={styles.replyInputContainer}>
            <TextInput
              style={styles.replyTextInput}
              placeholder="Write a reply..."
              placeholderTextColor="#999"
              value={replyText}
              onChangeText={setReplyText}
              multiline
            />
            <View style={styles.replyButtons}>
              <TouchableOpacity
                style={styles.cancelReplyButton}
                onPress={handleCancelReply}
              >
                <Text style={styles.cancelReplyText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.sendReplyButton,
                  !replyText.trim() && styles.disabledReplyButton,
                ]}
                onPress={handleSendReply}
                disabled={!replyText.trim()}
              >
                <Text style={styles.sendReplyText}>Send</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Comment Input Section */}
      <View style={styles.commentInputWrapper}>
        <CommentInput
          currentTime={videoState.currentTime}
          isDrawingMode={isDrawingMode}
          drawingColor={selectedColor}
          onAddComment={handleAddComment}
          onToggleDrawingMode={toggleDrawingMode}
          onColorSelect={handleColorSelect}
          onVoiceRecord={handleVoiceRecord}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 15,
    color: '#000',
  },
  videoWrapper: {
    position: 'relative',
    marginBottom: 100,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  videoTouchable: {
    width: '100%',
    height: 200,
  },
  anchoredModeIndicator: {
    position: 'absolute',
    top: 120,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    zIndex: 1000,
  },
  anchoredModeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  commentsSection: {
    flex: 1,
    backgroundColor: '#fff',
  },
  commentInputWrapper: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  replyInputWrapper: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  replyInputContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  replyTextInput: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#000',
    maxHeight: 80,
    marginBottom: 12,
  },
  replyButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  cancelReplyButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#e0e0e0',
  },
  cancelReplyText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  sendReplyButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#00C851',
  },
  disabledReplyButton: {
    backgroundColor: '#ccc',
  },
  sendReplyText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  anchorDotIndicator: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF0000', // Bright red for visibility
    borderWidth: 1,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 4,
    zIndex: 1003, // Above everything else
    justifyContent: 'center',
    alignItems: 'center',
  },
  temporaryDotIndicator: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFA500', // Orange color for temporary dot
    borderWidth: 1,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 4,
    zIndex: 1003, // Above everything else
    justifyContent: 'center',
    alignItems: 'center',
  },
  debugText: {
    color: 'white',
    fontSize: 4,
    fontWeight: 'bold',
  },
});
