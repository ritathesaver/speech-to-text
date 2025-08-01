import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import AudioRecorderPlayer from 'react-native-audio-recorder-player';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {formatTime} from './utils/formatTime';
import {transcribeAudio} from './api';
import {getUint8ArrayFromPath} from './utils/getUint8ArrayFromPath';
import StopIcon from './assets/icons/StopIcon';
import PlayIcon from './assets/icons/PlayIcon';

const audioRecorderPlayer = new AudioRecorderPlayer();

function App(): React.JSX.Element {
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [textFromSpeech, setTextFromSpeech] = useState('');
  const [displayedText, setDisplayedText] = useState('');
  const [textIndex, setTextIndex] = useState(0);
  const [recordTime, setRecordTime] = useState('00:00');

  useEffect(() => {
    if (textIndex < textFromSpeech.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + textFromSpeech[textIndex]);
        setTextIndex(prev => prev + 1);
      }, 50);

      return () => {
        clearTimeout(timeout);
      };
    }
  }, [textIndex, textFromSpeech]);

  const onStartRecord = async () => {
    setErrorMessage('');
    setIsLoading(true);

    try {
      await audioRecorderPlayer.startRecorder();
      audioRecorderPlayer.addRecordBackListener(e => {
        setRecordTime(formatTime(e.currentPosition));
      });
      setIsRecording(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      setErrorMessage(`Failed to start recording: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const onStopRecord = async () => {
    setErrorMessage('');
    setIsLoading(true);

    try {
      const path = await audioRecorderPlayer.stopRecorder();
      const uint8Array = await getUint8ArrayFromPath(path);
      const audioData = Array.from(uint8Array);
      const generatedText = await transcribeAudio(audioData);

      setTextFromSpeech(generatedText);
      setDisplayedText('');
      setTextIndex(0);

      audioRecorderPlayer.removeRecordBackListener();

      setIsRecording(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      setErrorMessage(`Failed to stop recording: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const recordButton = isRecording ? (
    <TouchableOpacity disabled={isLoading} onPress={onStopRecord}>
      <StopIcon />
    </TouchableOpacity>
  ) : (
    <TouchableOpacity disabled={isLoading} onPress={onStartRecord}>
      <PlayIcon />
    </TouchableOpacity>
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <View style={styles.wrapper}>
          <Text style={styles.title}>{recordTime}</Text>
          {recordButton}
          {isLoading && <ActivityIndicator />}
          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : (
            <Text style={styles.subTitle}>{displayedText}</Text>
          )}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F6EEE3',
    flex: 1,
  },
  wrapper: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 48,
    fontWeight: '600',
  },
  subTitle: {
    fontSize: 24,
    fontFamily: 'CourierPrime-Regular',
  },
  errorText: {
    fontSize: 24,
    fontFamily: 'CourierPrime-Regular',
    color: 'red',
  },
});

export default App;
