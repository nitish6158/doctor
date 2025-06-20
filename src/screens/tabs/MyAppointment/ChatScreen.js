import React, { useState, useRef } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { OTSession } from 'opentok-react-native';

const ChatScreen = ({ route }) => {
  const session = route.params;
  const [chatMessages, setChatMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sessionConnected, setSessionConnected] = useState(false);
  const sessionRef = useRef(null);

  const handleSend = () => {
    if (!sessionConnected) {
      console.warn("Session is not connected yet");
      return;
    }

    if (input.trim()) {
      sessionRef.current?.session?.signal(
        { type: 'chat', data: input.trim() },
        error => {
          if (error) console.log('Signal error:', error);
        }
      );
      setChatMessages(prev => [...prev, { text: input.trim(), sender: 'me' }]);
      setInput('');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <OTSession
        apiKey={session.apiKey}
        sessionId={session.sessionIdTokBox}
        token={session.tokBoxTokenPublisher}
        ref={sessionRef}
        eventHandlers={{
          sessionConnected: () => {
            console.log("Session Connected");
            setSessionConnected(true);
          },
          signal: e => {
            if (e.type === 'chat') {
              setChatMessages(prev => [...prev, { text: e.data, sender: 'other' }]);
            }
          },
        }}
      >
        <KeyboardAvoidingView
          style={styles.chatContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <FlatList
            data={chatMessages}
            renderItem={({ item }) => (
              <View
                style={[
                  styles.messageBubble,
                  item.sender === 'me' ? styles.myMessage : styles.theirMessage,
                ]}
              >
                <Text style={styles.messageText}>{item.text}</Text>
              </View>
            )}
            keyExtractor={(_, i) => i.toString()}
            contentContainerStyle={styles.messageList}
          />

          <View style={styles.inputContainer}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Type a message..."
              style={styles.input}
            />
            <TouchableOpacity onPress={handleSend}>
              <Text style={styles.sendButton}>Send</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </OTSession>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  chatContainer: {
    flex: 1,
    backgroundColor: '#e5ddd5',
  },
  messageList: {
    padding: 10,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 10,
    marginVertical: 4,
    borderRadius: 10,
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#dcf8c6', // WhatsApp green
    borderTopRightRadius: 0,
  },
  theirMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderTopLeftRadius: 0,
  },
  messageText: {
    fontSize: 16,
    color: '#000',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 8,
    backgroundColor: '#fff',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: '#ccc',
  },
  input: {
    flex: 1,
    padding: 10,
    backgroundColor: '#f1f1f1',
    borderRadius: 20,
    marginRight: 8,
  },
  sendButton: {
    color: '#075e54',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default ChatScreen;
