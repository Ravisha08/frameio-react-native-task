import AsyncStorage from '@react-native-async-storage/async-storage';
import { Comment, DrawingPath } from '../types';

const COMMENTS_KEY = '@frameio_comments';
const DRAWINGS_KEY = '@frameio_drawings';

export const saveComments = async (comments: Comment[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(comments);
    await AsyncStorage.setItem(COMMENTS_KEY, jsonValue);
  } catch (error) {
    console.error('Error saving comments:', error);
  }
};

export const loadComments = async (): Promise<Comment[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(COMMENTS_KEY);
    if (jsonValue !== null) {
      const comments = JSON.parse(jsonValue);
      // Convert date strings back to Date objects and ensure isNew is properly set
      return comments.map((comment: any) => ({
        ...comment,
        createdAt: new Date(comment.createdAt),
        isNew: comment.isNew || false, // Ensure isNew is always a boolean
        replies: comment.replies?.map((reply: any) => ({
          ...reply,
          createdAt: new Date(reply.createdAt),
          isNew: reply.isNew || false, // Ensure isNew is always a boolean for replies too
        })),
      }));
    }
    return [];
  } catch (error) {
    console.error('Error loading comments:', error);
    return [];
  }
};

export const saveDrawings = async (drawings: DrawingPath[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(drawings);
    await AsyncStorage.setItem(DRAWINGS_KEY, jsonValue);
  } catch (error) {
    console.error('Error saving drawings:', error);
  }
};

export const loadDrawings = async (): Promise<DrawingPath[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(DRAWINGS_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue);
    }
    return [];
  } catch (error) {
    console.error('Error loading drawings:', error);
    return [];
  }
};

export const clearAll = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([COMMENTS_KEY, DRAWINGS_KEY]);
  } catch (error) {
    console.error('Error clearing data:', error);
  }
};
