import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Dimensions,
  PanResponder,
} from 'react-native';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { formatTime } from '../utils/helpers';
import { Anchor } from '../assets/svgPath';

const { width: screenWidth } = Dimensions.get('window');

interface VideoPlayerProps {
  source: { uri: string };
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isFullscreen: boolean;
  isAnchoredCommentMode: boolean;
  onPlayPause: () => void;
  onTimeUpdate: (time: number) => void;
  onDurationChange: (duration: number) => void;
  onFullscreenToggle: () => void;
  onAnchoredCommentPress: () => void;
  onSeek: (time: number) => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  source,
  isPlaying,
  currentTime,
  duration,
  isFullscreen,
  isAnchoredCommentMode,
  onPlayPause,
  onTimeUpdate,
  onDurationChange,
  onFullscreenToggle,
  onAnchoredCommentPress,
  onSeek,
}) => {
  const videoRef = useRef<Video>(null);
  const [showControls, setShowControls] = useState(true);
  const [showSeekIndicator, setShowSeekIndicator] = useState(false);
  const [seekTime, setSeekTime] = useState(0);
  const [gestureStartTime, setGestureStartTime] = useState(0);
  const [lastSeekTime, setLastSeekTime] = useState(0);

  // Controls will stay visible all the time
  // Removed auto-hide functionality

  // Handle seeking when currentTime prop changes (only for manual seeks)
  useEffect(() => {
    if (videoRef.current && Math.abs(currentTime - lastSeekTime) > 5) {
      console.log('Manual seek to:', currentTime, 'from:', lastSeekTime);
      videoRef.current.seek(currentTime);
      setLastSeekTime(currentTime);
    }
  }, [currentTime, lastSeekTime]);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      // Only respond to horizontal gestures for seeking, and only if not in anchored comment mode
      if (isAnchoredCommentMode) return false;
      return (
        Math.abs(gestureState.dx) > Math.abs(gestureState.dy) &&
        Math.abs(gestureState.dx) > 15
      );
    },
    onPanResponderGrant: () => {
      setGestureStartTime(currentTime);
      setShowSeekIndicator(true);
      setShowControls(true);
    },
    onPanResponderMove: (evt, gestureState) => {
      const sensitivity = 0.3;
      const timeChange =
        (gestureState.dx / screenWidth) * duration * sensitivity;
      const newTime = Math.max(
        0,
        Math.min(duration, gestureStartTime + timeChange),
      );
      setSeekTime(newTime);
    },
    onPanResponderRelease: () => {
      setShowSeekIndicator(false);
      onSeek(seekTime);
    },
  });

  const toggleFullscreen = () => {
    setShowControls(true);
    onFullscreenToggle();
  };

  return (
    <View style={styles.container}>
      {/* Video Container */}
      <View style={styles.videoContainer}>
        <View style={styles.videoTouchable} pointerEvents="none">
          <Video
            ref={videoRef}
            source={source}
            style={styles.video}
            paused={!isPlaying}
            volume={1.0}
            muted={false}
            audioOnly={false}
            bufferConfig={{
              minBufferMs: 15000,
              maxBufferMs: 50000,
              bufferForPlaybackMs: 2500,
              bufferForPlaybackAfterRebufferMs: 5000,
            }}
            onProgress={data => onTimeUpdate(data.currentTime)}
            onLoad={data => {
              console.log(
                'Video loaded successfully, duration:',
                data.duration,
              );
              onDurationChange(data.duration);
            }}
            resizeMode="contain"
            onError={error => {
              console.error('Video error:', error);
              console.log('Video source:', source);
              // Retry after a short delay
              setTimeout(() => {
                console.log('Retrying video load...');
              }, 2000);
            }}
            onSeek={data => {
              console.log('Video seeked to:', data.currentTime);
            }}
            onEnd={() => {
              console.log('Video ended');
            }}
            onLoadStart={() => console.log('Video loading started')}
            onBuffer={({ isBuffering }) =>
              console.log('Video buffering:', isBuffering)
            }
            onReadyForDisplay={() => console.log('Video ready for display')}
            ignoreSilentSwitch="obey"
            playInBackground={false}
            playWhenInactive={false}
          />

          {showSeekIndicator && (
            <View style={styles.seekIndicator}>
              <View style={styles.seekIndicatorContent}>
                <Icon name="fast-rewind" size={24} color="white" />
                <Text style={styles.seekTimeText}>{formatTime(seekTime)}</Text>
                <Icon name="fast-forward" size={24} color="white" />
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Controls Section Below Video */}
      <View style={styles.controlsSection} {...panResponder.panHandlers}>
        {/* Interactive Green Progress Bar */}
        <TouchableOpacity
          style={styles.progressContainer}
          onPress={event => {
            const { locationX } = event.nativeEvent;
            const progress = locationX / screenWidth;
            const newTime = progress * duration;
            onSeek(newTime);
          }}
          activeOpacity={1}
        >
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${(currentTime / duration) * 100}%` },
              ]}
            />
          </View>
        </TouchableOpacity>

        {/* Video Controls */}
        <View style={styles.videoControls}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => {
              console.log('Play/Pause button pressed');
              onPlayPause();
            }}
            activeOpacity={0.7}
          >
            <Icon
              name={isPlaying ? 'pause' : 'play-arrow'}
              size={24}
              color="white"
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.controlButton}>
            <Icon name="volume-up" size={20} color="white" />
          </TouchableOpacity>

          <Text style={styles.timeDisplay}>
            {formatTime(currentTime)} / {formatTime(duration)}
          </Text>

          <TouchableOpacity
            style={[
              styles.anchorButton,
              isAnchoredCommentMode && styles.activeAnchorButton,
            ]}
            onPress={onAnchoredCommentPress}
          >
            <Icon
              name="place"
              size={16}
              color={isAnchoredCommentMode ? '#FF6B6B' : 'white'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={toggleFullscreen}
          >
            <Icon
              name={isFullscreen ? 'fullscreen-exit' : 'fullscreen'}
              size={20}
              color="white"
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // backgroundColor: 'green',
    borderRadius: 12,
  },
  videoContainer: {
    height: 200,

    borderRadius: 12,
  },
  videoTouchable: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  video: {
    width: '100%',
    height: '120%',
    overflow: 'hidden',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  controlsSection: {
    backgroundColor: '#1E1E1E',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    // paddingBottom: 8,
    // minHeight: 60,
    // paddingTop: 8,
  },
  controlButton: {
    // padding: 8,
  },
  activeButton: {
    backgroundColor: 'rgba(255, 107, 107, 0.3)',
    borderRadius: 20,
  },
  anchorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    gap: 4,
  },
  activeAnchorButton: {
    backgroundColor: 'rgba(255, 107, 107, 0.3)',
  },
  anchorButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  activeAnchorButtonText: {
    color: '#FF6B6B',
  },
  progressContainer: {
    height: 4,
    backgroundColor: '#333',
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 2,
  },
  progressBar: {
    flex: 1,
    backgroundColor: '#333',
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#00C851',
    borderRadius: 2,
  },
  videoControls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  timeDisplay: {
    color: '#fff',
    fontSize: 16,
    flex: 1,
    textAlign: 'center',
  },
  seekIndicator: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -75 }, { translateY: -25 }],
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  seekIndicatorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seekTimeText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 10,
  },
});
