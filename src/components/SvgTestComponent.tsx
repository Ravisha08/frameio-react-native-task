import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SampleIcon } from '../assets/svgPath';

const SvgTestComponent: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>SVG Test Component</Text>
      <Text style={styles.subtitle}>Testing SVG import functionality</Text>

      <View style={styles.iconContainer}>
        <SampleIcon width={48} height={48} fill="#007AFF" />
        <Text style={styles.iconLabel}>Sample Icon</Text>
      </View>

      <Text style={styles.instructions}>
        If you can see the star icon above, SVG setup is working correctly!
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  iconLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  instructions: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default SvgTestComponent;
