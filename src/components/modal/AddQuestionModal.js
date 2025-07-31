import React from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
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
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

const AddQuestionModal = ({
  visible,
  onClose,
  question,
  setQuestion,
  options,
  setOptions,
  onAddQuestion,
  isEditMode,
  loading,
}) => {
  const t = useTranslation();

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
      animationType="slide"
      transparent
      statusBarTranslucent
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.modalOverlay}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Image source={Images.icon_cross} style={styles.iconClose} />
            </TouchableOpacity>

          <View style={styles.sheetContainer}>
           
            <KeyboardAwareScrollView
              showsVerticalScrollIndicator={false}
              enableOnAndroid
              extraScrollHeight={Platform.OS === 'ios' ? 40 : 100}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollView}
            >
              <Text style={styles.modalTitle}>
                {isEditMode ? t('EditQuestion') : t('AddNewQuestion')}
              </Text>

              <Text style={styles.label}>{t('Question')}</Text>
              <CustomTextInput
                placeholder={t('EnterYourQuestion')}
                value={question}
                onChangeText={setQuestion}
                width="100%"
                icon={false}
                required = {true}
              />

              <View style={styles.optionHeader}>
                <Text style={styles.label}>
                  {t('Options')} ({options.length}/4)
                </Text>
                {options.length < 4 && (
                  <TouchableOpacity onPress={handleAddOption}>
                    <Image
                      source={Images.icon_question_add}
                      style={styles.addOptionIcon}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                )}
              </View>

              {options.map((opt, index) => (
                <View key={index} style={styles.optionBlock}>
                  <View style={styles.optionTopRow}>
                    <Text style={styles.optionLabel}>{t('Option')} {index + 1}</Text>
                    <TouchableOpacity onPress={() => handleDeleteOption(index)}>
                      <Image
                        source={Images.deleteCover}
                        style={styles.optionDeleteIcon}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  </View>
                  <CustomTextInput
                    placeholder={t('EnterOption')}
                    value={opt}
                    width="100%"
                    onChangeText={(text) => handleOptionChange(text, index)}
                    icon={false}
                    marginVertical="0%"
                    required = {true}
                  />
                </View>
              ))}

              <TouchableOpacity
                onPress={onAddQuestion}
                style={styles.submitButton}
                disabled={loading}
              >
                <Text style={styles.submitButtonText}>
                  {isEditMode ? t('UpdateQuestion') : t('AddQuestion')}
                </Text>
              </TouchableOpacity>
            </KeyboardAwareScrollView>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: Colors.white,
    borderTopRightRadius: wp * 6 / 100,
    borderTopLeftRadius: wp * 6 / 100,
    paddingHorizontal: wp * 5 / 100,
    paddingTop: wp * 3 / 100,
    maxHeight: hp * 85 / 100,
    paddingBottom: 20,
  },
  closeButton: {
    alignSelf: 'center',
    backgroundColor: Colors.white,
    padding: wp * 2 / 100,
    borderRadius: 100,
    marginBottom: wp * 3 / 100,
  },
  iconClose: {
    width: wp * 5 / 100,
    height: wp * 5 / 100,
    resizeMode: 'contain',
  },
  scrollView: {
    paddingBottom: 50,
  },
  modalTitle: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(18),
    textAlign: 'center',
    color: Colors.black,
    marginBottom: wp * 4 / 100,
  },
  label: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(14),
    color: Colors.black,
    marginBottom: wp * 2 / 100,
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: wp * 2 / 100,
  },
  addOptionIcon: {
    width: wp * 6 / 100,
    height: wp * 6 / 100,
  },
  optionBlock: {
    marginVertical: wp * 2 / 100,
  },
  optionTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: wp * 1 / 100,
  },
  optionLabel: {
    fontFamily: Fonts.SemiBold,
    fontSize: ResponsiveFont(13),
    color: Colors.black,
  },
  optionDeleteIcon: {
    width: wp * 6.5 / 100,
    height: wp * 6.5 / 100,
  },
  submitButton: {
    backgroundColor: Colors.blue,
    paddingVertical: wp * 3.5 / 100,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: wp * 5 / 100,
    marginBottom: wp * 5 / 100,
  },
  submitButtonText: {
    color: Colors.white,
    fontSize: ResponsiveFont(16),
    fontFamily: Fonts.Bold,
  },
});

export default AddQuestionModal;
