import moment from 'moment';

export const formatTime = (seconds: number): string => {
  const duration = moment.duration(seconds, 'seconds');
  const hours = Math.floor(duration.asHours());
  const minutes = duration.minutes();
  const secs = duration.seconds();

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const formatDate = (date: Date): string => {
  return moment(date).format('MMM D, YYYY');
};

export const formatTimestamp = (date: Date): string => {
  return moment(date).format('MMM D, h:mm A');
};

export const formatCommentTime = (
  date: Date,
  isNew: boolean = false,
): string => {
  // Check if isNew is explicitly true
  if (isNew === true) {
    return 'Just now';
  }

  // Use moment to generate fake times for existing comments
  const momentDate = moment(date);

  // Generate fake times using moment
  const fakeTimes = [
    moment().hour(21).minute(30).format('h:mm A'), // 9:30 PM
    moment().hour(20).minute(15).format('h:mm A'), // 8:15 PM
    moment().hour(19).minute(45).format('h:mm A'), // 7:45 PM
    moment().hour(18).minute(20).format('h:mm A'), // 6:20 PM
    moment().hour(17).minute(10).format('h:mm A'), // 5:10 PM
    moment().hour(16).minute(55).format('h:mm A'), // 4:55 PM
    moment().hour(15).minute(30).format('h:mm A'), // 3:30 PM
    moment().hour(14).minute(15).format('h:mm A'), // 2:15 PM
    moment().hour(13).minute(45).format('h:mm A'), // 1:45 PM
    moment().hour(12).minute(30).format('h:mm A'), // 12:30 PM
    moment().hour(11).minute(20).format('h:mm A'), // 11:20 AM
    moment().hour(10).minute(15).format('h:mm A'), // 10:15 AM
    moment().hour(9).minute(30).format('h:mm A'), // 9:30 AM
    moment().hour(8).minute(45).format('h:mm A'), // 8:45 AM
    moment().hour(7).minute(20).format('h:mm A'), // 7:20 AM
  ];

  // Use a simple hash of the date to get consistent fake times
  const hash = momentDate.valueOf() % fakeTimes.length;
  return fakeTimes[hash];
};

export const parseTimestamp = (timestamp: string): Date => {
  return moment(timestamp, 'MMM D, h:mm A').toDate();
};

export const DRAWING_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#45B7D1', // Blue
  '#96CEB4', // Green
  '#FFEAA7', // Yellow
  '#DDA0DD', // Plum
  '#98D8C8', // Mint
  '#F7DC6F', // Gold
];

export const DEFAULT_DRAWING_COLOR = '#FF6B6B';
