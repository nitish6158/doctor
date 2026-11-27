import React from 'react';
import { Keyboard, TouchableWithoutFeedback } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

const KeyboardAwareWrapper = ({ children, scrollRef, style = {} }) => {
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAwareScrollView
        enableOnAndroid
        extraScrollHeight={10}
        keyboardOpeningTime={0}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}  
        innerRef={(ref) => {
          if (scrollRef) scrollRef.current = ref;
        }}
        style={[{ flex: 1 }, style]}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 20, alignItems: 'center' }}
      >
        {children}
      </KeyboardAwareScrollView>
    </TouchableWithoutFeedback>
  );
};

export default KeyboardAwareWrapper;
