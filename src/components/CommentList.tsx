import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Comment } from '../types';
import { formatTime, formatCommentTime } from '../utils/helpers';

interface CommentListProps {
  comments: Comment[];
  currentTime: number;
  onSeekToComment?: (timestamp: number) => void;
  onReply?: (commentId: string) => void;
}

export const CommentList: React.FC<CommentListProps> = ({
  comments,
  currentTime,
  onSeekToComment,
  onReply,
}) => {
  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarColor = (name: string): string => {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <View style={styles.container}>
      <View style={styles.commentsHeader}>
        <Text style={styles.commentsTitle}>Comments</Text>
        <View style={styles.commentsBadge}>
          <Text style={styles.commentsBadgeText}>{comments.length}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.commentsList}
        showsVerticalScrollIndicator={false}
      >
        {comments.map(comment => (
          <View key={comment.id} style={styles.commentContainer}>
            {/* Main Comment */}
            <View style={styles.commentItem}>
              <View style={styles.avatar}>
                <Icon name="person" size={20} color="#666" />
              </View>
              <View style={styles.commentContent}>
                <View style={styles.commentHeader}>
                  <Text style={styles.username}>{comment.author}</Text>
                  <Text style={styles.timestamp}>
                    {comment.isNew
                      ? 'Just now'
                      : formatCommentTime(comment.createdAt, comment.isNew)}
                  </Text>
                  <TouchableOpacity>
                    <Icon name="more-vert" size={18} color="#666" />
                  </TouchableOpacity>
                </View>
                <View style={styles.commentTextContainer}>
                  <TouchableOpacity
                    onPress={() =>
                      onSeekToComment && onSeekToComment(comment.timestamp)
                    }
                    style={[
                      styles.timeStampContainer,
                      Math.abs(comment.timestamp - currentTime) < 1 &&
                        styles.currentTimeStamp,
                    ]}
                  >
                    <Text
                      style={[
                        styles.timeStamp,
                        Math.abs(comment.timestamp - currentTime) < 1 &&
                          styles.currentTimeStampText,
                      ]}
                    >
                      {formatTime(comment.timestamp)}
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.commentText}>
                    {comment.text.replace(/\d{2}:\d{2}\s*/, '')}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.replyButton}
                  onPress={() => onReply && onReply(comment.id)}
                >
                  <Icon name="reply" size={14} color="#00C851" />
                  <Text style={styles.replyText}>Reply</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Replies */}
            {comment.replies && comment.replies.length > 0 && (
              <View style={styles.repliesContainer}>
                {comment.replies.map(reply => (
                  <View key={reply.id} style={styles.replyItem}>
                    <View style={styles.replyAvatar}>
                      <Icon name="person" size={16} color="#666" />
                    </View>
                    <View style={styles.replyContent}>
                      <View style={styles.replyHeader}>
                        <Text style={styles.replyUsername}>{reply.author}</Text>
                        <Text style={styles.replyTimestamp}>
                          {reply.isNew
                            ? 'Just now'
                            : formatCommentTime(reply.createdAt, reply.isNew)}
                        </Text>
                      </View>
                      <Text style={styles.replyTextContent}>
                        {reply.text.replace(/\d{2}:\d{2}\s*/, '')}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  commentsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    // marginTop: 20,
    marginBottom: 16,
    gap: 8,
  },
  commentsTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
  },
  commentsBadge: {
    backgroundColor: '#EFEFEF',
    borderRadius: 8,
    height: 24,
    width: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentsBadgeText: {
    fontSize: 12,
    color: '#475467',
    fontWeight: '600',
  },
  commentsList: {
    flex: 1,
  },
  commentContainer: {
    marginBottom: 16,
  },
  commentItem: {
    flexDirection: 'row',

    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
    borderRadius: 12,
    padding: 12,
  },
  repliesContainer: {
    marginTop: 8,
    marginLeft: 20,
    paddingLeft: 16,
    borderLeftWidth: 2,
    borderLeftColor: '#e0e0e0',
  },
  replyItem: {
    flexDirection: 'row',
    marginBottom: 8,

    borderRadius: 8,
    padding: 8,
  },
  replyAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  replyContent: {
    flex: 1,
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  replyUsername: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  replyTimestamp: {
    fontSize: 12,
    color: '#666',
  },
  replyTextContent: {
    fontSize: 14,
    color: '#000',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  timestamp: {
    fontSize: 14,
    color: '#666',
  },
  commentTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  timeStampContainer: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  timeStamp: {
    fontSize: 14,

    color: '#0E8747',
    fontWeight: '600',
  },
  currentTimeStamp: {
    backgroundColor: '#00C851',
  },
  currentTimeStampText: {
    color: '#fff',
  },
  commentText: {
    fontSize: 16,
    color: '#000',
    flex: 1,
  },
  replyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  replyText: {
    fontSize: 14,
    color: '#00C851',
    fontWeight: '500',
  },
});
