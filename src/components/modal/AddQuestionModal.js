import React from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
  KeyboardAvoidingView
} from 'react-native';
import {
  Images,
  Colors,
  Fonts,
  ResponsiveFont,
  WindowWidth as wp,
  WindowHeight as hp,
} from '../../assets';
import { CustomTextInput } from '../input';
import { useTranslation } from '../customhooks';

const AddQuestionModal = ({
  visible,
  onClose,
  question,
  setQuestion,
  options,
  setOptions,
  onAddQuestion,
  isEditMode,
}) => {
  const t = useTranslation()
  const handleAddOption = () => {
    if (options.length < 4) {
      setOptions([...options, '']);
    }
  };

  const handleDeleteOption = (index) => {
    const newOptions = options.filter((_, i) => i !== index);
    setOptions(newOptions);
  };

  const handleOptionChange = (text, index) => {
    const updatedOptions = [...options];
    updatedOptions[index] = text;
    setOptions(updatedOptions);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      presentationStyle="overFullScreen"
      statusBarTranslucent={true}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <Image source={Images.icon_cross} style={styles.iconClose} />
          </Pressable>
          <View style={styles.bottomSheet}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {isEditMode ? 'Edit Question' : 'Add New Question'}
              </Text>
              <Text style={styles.label}>Question</Text>
              {/* <TextInput
              style={styles.inputField}
              placeholder="Enter Your Question"
              value={question}
              onChangeText={setQuestion}
            /> */}
              <CustomTextInput
                style={styles.inputField}
                placeholder="Enter Your Question"
                value={question}
                onChangeText={setQuestion}
                width='100%'
                icon={false}
              />
              <View style={{ flexDirection: "row", justifyContent: 'space-between' }}>
                <Text style={styles.label}>Options ({options.length}/4)</Text>
                {options.length < 4 && (
                  <TouchableOpacity onPress={handleAddOption} style={styles.addOptionButton}>
                    <Image
                      source={Images.icon_question_add}
                      style={styles.addOptionIcon}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                )}
              </View>
              {options.map((opt, index) => (
                <View key={index} style={styles.optionRow}>
                  <View style={{ flexDirection: "row", justifyContent: 'space-between', }}>
                    <Text style={styles.optionLabel}>Question {index + 1}</Text>
                    <TouchableOpacity onPress={() => handleDeleteOption(index)}>
                      <Image
                        source={Images.deleteCover}
                        style={styles.optionDeleteIcon}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  </View>
                  <CustomTextInput
                    // style={styles.optionInput}
                    placeholder="Enter Option"
                    value={opt}
                    width='100%'
                    onChangeText={(text) => handleOptionChange(text, index)}
                    icon={false}
                    marginVertical='0%'
                  />
                </View>
              ))}

              <TouchableOpacity onPress={onAddQuestion} style={styles.submitButton}>
                <Text style={styles.submitButtonText}>{isEditMode ? "Update Question" : "Add Question"}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  closeButton: {
    alignSelf: 'center',
    marginBottom: '2%',
    backgroundColor: Colors.white,
    padding: '4%',
    borderRadius: '50%',

  },
  bottomSheet: {
    backgroundColor: Colors.white,
    borderTopRightRadius: wp * 6 / 100,
    borderTopLeftRadius: wp * 6 / 100,
    paddingHorizontal: wp * 5 / 100,
    paddingTop: wp * 3 / 100,
    paddingBottom: hp * 4 / 100,
    // maxHeight: hp * 80 / 100,
  },

  crossIconContainer: {
    alignSelf: 'center',
    backgroundColor: Colors.white,
    borderRadius: 50,
    padding: wp * 1 / 100,
    marginBottom: wp * 3 / 100,
  },

  crossIcon: {
    width: wp * 10 / 100,
    height: wp * 10 / 100,
  },

  modalTitle: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(18),
    textAlign: 'center',
    marginBottom: wp * 4 / 100,
    color: Colors.black,
  },

  label: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(14),
    marginBottom: wp * 2 / 100,
    color: Colors.black,
  },

  inputField: {
    borderWidth: 1,
    borderColor: Colors.blue,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: wp * 4 / 100,
    marginBottom: wp * 4 / 100,
    fontFamily: Fonts.Regular,
    fontSize: ResponsiveFont(14),
    color: Colors.black,
    width: '100%',
  },

  optionRow: {
    marginVertical: wp * 2 / 100,
  },

  optionLabel: {
    fontFamily: Fonts.SemiBold,
    fontSize: ResponsiveFont(13),
    color: Colors.black,
    marginBottom: wp * 1 / 100,
  },

  optionInputWrapper: {
    // flexDirection: 'row',
    // alignItems: 'center',
    // flex:1,
    // width:'100%',
    backgroundColor: 'red'
  },

  optionInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.blue,
    borderRadius: 10,
    padding: wp * 4 / 100,
    fontFamily: Fonts.Regular,
    fontSize: ResponsiveFont(14),
    width: '100%',
  },

  optionDeleteIcon: {
    width: wp * 6.5 / 100,
    height: wp * 6.5 / 100,
    marginLeft: wp * 2 / 100,
  },

  addOptionButton: {
    marginTop: wp * 1 / 100,
    alignSelf: 'flex-start',
  },

  addOptionIcon: {
    width: wp * 6 / 100,
    height: wp * 6 / 100,
  },

  submitButton: {
    backgroundColor: Colors.blue,
    paddingVertical: wp * 3.5 / 100,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: wp * 5 / 100,
    width: '100%'
  },

  submitButtonText: {
    color: Colors.white,
    fontSize: ResponsiveFont(16),
    fontFamily: Fonts.Bold,
  },
});

export default AddQuestionModal;
