import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions, PanResponder } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { DrawingPath, Point } from '../types';

const { width: screenWidth } = Dimensions.get('window');
const videoWidth = screenWidth - 40; // Account for padding
const videoHeight = 200; // Match the video height from VideoPlayer

interface DrawingCanvasProps {
  isDrawingMode: boolean;
  drawingColor: string;
  onDrawingComplete: (path: DrawingPath) => void;
  existingDrawings?: DrawingPath[];
}

export const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  isDrawingMode,
  drawingColor,
  onDrawingComplete,
  existingDrawings = [],
}) => {
  const [currentPath, setCurrentPath] = useState<DrawingPath | null>(null);
  const [paths, setPaths] = useState<DrawingPath[]>(existingDrawings);

  // Update paths when existingDrawings change
  useEffect(() => {
    setPaths(existingDrawings);
  }, [existingDrawings]);

  // Auto-clear drawings after 3 seconds
  useEffect(() => {
    if (paths.length > 0) {
      const timer = setTimeout(() => {
        setPaths([]);
      }, 3000); // Clear after 3 seconds

      return () => clearTimeout(timer);
    }
  }, [paths.length]);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => isDrawingMode,
    onMoveShouldSetPanResponder: () => isDrawingMode,
    onPanResponderGrant: evt => {
      if (!isDrawingMode) return;
      const { locationX, locationY } = evt.nativeEvent;

      const newPath: DrawingPath = {
        points: [{ x: locationX, y: locationY }],
        color: drawingColor,
        strokeWidth: 3,
      };
      setCurrentPath(newPath);
    },
    onPanResponderMove: evt => {
      if (!isDrawingMode || !currentPath) return;
      const { locationX, locationY } = evt.nativeEvent;

      const updatedPath = {
        ...currentPath,
        points: [...currentPath.points, { x: locationX, y: locationY }],
      };
      setCurrentPath(updatedPath);
    },
    onPanResponderRelease: () => {
      if (currentPath && currentPath.points.length > 1) {
        setPaths(prev => [...prev, currentPath]);
        onDrawingComplete(currentPath);
      }
      setCurrentPath(null);
    },
  });

  const createPathData = (points: Point[]): string => {
    if (points.length === 0) return '';
    if (points.length === 1) {
      return `M ${points[0].x} ${points[0].y}`;
    }

    let pathData = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      pathData += ` L ${points[i].x} ${points[i].y}`;
    }
    return pathData;
  };

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <Svg width={videoWidth} height={videoHeight} style={styles.svg}>
        {paths.map((path, index) => (
          <Path
            key={index}
            d={createPathData(path.points)}
            stroke={path.color}
            strokeWidth={path.strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {currentPath && (
          <Path
            d={createPathData(currentPath.points)}
            stroke={currentPath.color}
            strokeWidth={currentPath.strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: videoWidth,
    height: videoHeight,
    zIndex: 10,
  },
  svg: {
    width: videoWidth,
    height: videoHeight,
  },
});
