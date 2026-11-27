import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  ImageBackground,
  Alert
} from 'react-native';
import { I18nManager } from 'react-native';
import {
  Images,
  Colors,
  Fonts,
  ResponsiveFont,
  WindowWidth as wp,
} from '../../../../../assets';
import { MyquestionsStyles } from './MyquestionsStyles';
import {
  FloatingBackgroundCard,
  ListingCard,
} from '../../../../../components/card';
import {
  useTranslation
} from '../../../../../components/customhooks';
import {
  AvailabilityModal,
  AddQuestionModal,
  Loader,
  CustomAlertModal
} from '../../../../../components/modal';
import {
  AddQuestionerAction,
  UpdateUserInfo,
  ClearStatusQuestion
} from '../../../../../Redux/actions';
import { connect } from 'react-redux';
import AppWrapper from '../../../../../components/AppWrapper';
import { useLanguage } from '../../../../../context/LanguageContext';
const sampleQuestions = [
  {
    id: '1',
    question: 'Have you ever consulted this caregiver?',
    options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
  },
  {
    id: '2',
    question: 'Do you feel comfortable during consultations?',
    options: ['Yes', 'No', 'Sometimes', 'Never'],
  },
  {
    id: '3',
    question: 'How was your experience with the treatment?',
    options: ['Good', 'Average', 'Bad', 'Not Sure'],
  },
];

const MyquestionsScreen = props => {
  const t = useTranslation();
    const { appLanguage } = useLanguage();

  const [isEditMode, setIsEditMode] = useState(false);
  const [modalType, setModalType] = useState('');
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [alertModalVisible, setAlertModalVisible] = useState(false);

  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
  const handleAddNewQuestion = () => {
    if (question.trim() && options.filter(o => o.trim()).length >= 2) {
      const existingQuestions = props?.userData?.doctorPreAppointment?.questionList || [];

      const updatedQuestion = {
        id: isEditMode ? editingQuestionId : 0,
        questionName: question.trim(),
        questionDescription: '',
        optionRequestList: options
          .filter(o => o.trim())
          .map((opt, index) => ({
            id: 0, // Let backend assign if new, or track if editing
            description: opt.trim(),
          })),
      };

      const newQuestionList = isEditMode
        ? existingQuestions.map(q =>
          q.id === editingQuestionId ? updatedQuestion : q
        )
        : [...existingQuestions, updatedQuestion];

      const reqParam = {
        id: props?.userData?.doctorPreAppointment?.id || 0,
        doctorId: props.userId,
        appointmentQuestionList: newQuestionList,
        appLanguage: appLanguage?.toLowerCase(),
      };
      if (isEditMode) {
        setModalType('questionerUpdated');
      } else {
        setModalType('questionerAdded');
      }
      props.AddQuestionerAction(reqParam);
    } else {
      Alert.alert(t('EnterQuestionAndOptions'));
    }
  };


  const confirmDeleteQuestion = (idToDelete) => {
    Alert.alert(
      t('ConfirmDelete'),
      t('DeleteQuestionConfirmation'),
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: () => handleDeleteQuestion(idToDelete),
          style: 'destructive',
        },
      ]
    );
  };

  const handleDeleteQuestion = (idToDelete) => {
    const existingQuestions = props?.userData?.doctorPreAppointment?.questionList || [];

    const filteredQuestions = existingQuestions.filter(q => q.id !== idToDelete);

    const reqParam = {
      id: props?.userData?.doctorPreAppointment?.id || 0,
      doctorId: props.userId,
      appointmentQuestionList: filteredQuestions,
      appLanguage: appLanguage?.toLowerCase(),

    };

    props.AddQuestionerAction(reqParam);
    setModalType('questionerDelete'); // New state to track type of action
    setIsSuccessModalVisible(true);
    setTimeout(() => setIsSuccessModalVisible(false), 1200);
  };

  // const handleAddNewQuestion = () => {
  //   if (question.trim() && options.filter(o => o.trim()).length >= 2) {
  //     const newQuestion = {
  //       id: Date.now().toString(),
  //       question,
  //       options: options.filter(o => o.trim()),
  //     };
  //     sampleQuestions.push(newQuestion); // Replace with actual state/update logic

  //     setIsModalOpen(false);
  //     setQuestion('');
  //     setOptions(['', '']);

  //     setIsSuccessModalVisible(true);
  //     setTimeout(() => setIsSuccessModalVisible(false), 1200);
  //   } else {
  //     alert("Please enter a question and at least 2 options.");
  //   }
  // };

  const renderQuestionItem = ({ item }) => (
    <ListingCard customStyles={MyquestionsStyles.card1}>
      <View style={MyquestionsStyles.questionHeader}>
        <View style={MyquestionsStyles.iconWithText}>
          <Image
            source={Images.questionMarkIcon}
            style={MyquestionsStyles.questionIcon}
          />
          <Text style={MyquestionsStyles.questionText}>{item.questionName}</Text>
        </View>
        <View style={MyquestionsStyles.actionIcons}>

          <TouchableOpacity
            style={MyquestionsStyles.ButtonContainer}
            onPress={() => {

              if (props?.userData?.doctorStaff) {
                if (
                  props.permissions?.['myquestions']?.update ===
                  true
                ) {
                  setIsEditMode(true);
                  setIsModalOpen(true);
                  setEditingQuestionId(item.id);
                  setQuestion(item.questionName);
                  setOptions(item.optionRequestList.map(opt => opt.description));
                } else {
                  setAlertModalVisible(true);
                  return false;
                }
              } else {
                setIsEditMode(true);
                setIsModalOpen(true);
                setEditingQuestionId(item.id);
                setQuestion(item.questionName);
                setOptions(item.optionRequestList.map(opt => opt.description));
              }

            }}
          >
            <Image
              source={Images.edit}
              style={MyquestionsStyles.actionIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {props?.userData?.doctorPreAppointment?.questionList?.length > 1 && (
            <TouchableOpacity
              style={MyquestionsStyles.DeleteButtonContainer}
              onPress={() => {
                if (props?.userData?.doctorStaff) {
                  if (
                    props.permissions?.['myquestions']?.delete ===
                    true
                  ) {
                    confirmDeleteQuestion(item.id)
                  } else {
                    setAlertModalVisible(true);
                    return false;
                  }
                } else {
                  confirmDeleteQuestion(item.id)
                }
              }}
            >
              <Image
                source={Images.icon_delete}
                style={MyquestionsStyles.actionIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
      {item?.optionRequestList.map((option, idx) => (
        <View key={idx} style={MyquestionsStyles.optionBox}>
          <Text style={MyquestionsStyles.optionText}>{option?.description}</Text>
        </View>
      ))}
    </ListingCard>
  );

  const updateUserData = useCallback(async () => {

    const req = {
      doctorId: props?.userId,
      doctorStaffId: props?.userData?.doctorStaff ? props?.userData?.adminResponsePayload?.id : 0,
      appLanguage: appLanguage?.toLowerCase()

    }
    await props.UpdateUserInfo(req);

  }, [props.userId, props.UpdateUserInfo]);

  const clearResponseAtReducer = useCallback(async () => {
    await props.ClearStatusQuestion();
  }, [props?.addQuestionerResponseCode]);

  useEffect(() => {
    if (props?.addQuestionerResponseCode === 200) {
      updateUserData();
      clearResponseAtReducer();
      setIsModalOpen(false);
      setIsEditMode(false);
      setEditingQuestionId(null);
      setQuestion('');
      setOptions(['', '']);
      setIsSuccessModalVisible(true);
      setTimeout(() => setIsSuccessModalVisible(false), 1200);
    }
  }, [props?.addQuestionerResponseCode]);

  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={MyquestionsStyles.background}
        resizeMode="cover">

        {/* <View style={MyquestionsStyles.topView}>
          <TouchableOpacity
            style={MyquestionsStyles.tabNameContainer1}
            onPress={() => props.navigation.goBack()}>
            <Image source={Images.back_Icon} style={[MyquestionsStyles.backIcon, {
              transform: [
                {
                  scaleX: I18nManager.isRTL ? -1 : 1
                }]
            }]} />
          </TouchableOpacity>
          <View style={MyquestionsStyles.tabNameContainer}>
            <Text style={MyquestionsStyles.tabName}>{t('MyQuestions')}</Text>
          </View>
        </View> */}

        <View style={MyquestionsStyles.header}>
          <View style={MyquestionsStyles.header5}>
            <TouchableOpacity
              style={MyquestionsStyles.backIconContainer}
              onPress={() => {
                props.navigation.goBack();
              }}>
              <Image
                source={Images.back_Icon}
                style={[
                  MyquestionsStyles.backIcon,
                  {
                    transform: [
                      {
                        scaleX: I18nManager.isRTL ? -1 : 1
                      }
                    ]
                  }
                ]}
              />
            </TouchableOpacity>
            <View style={MyquestionsStyles.centerContainer}>
              <Text style={MyquestionsStyles.tabName}>{t('MyQuestions')}</Text>
            </View>
          </View>
        </View>

        <View style={MyquestionsStyles.bottomView}>
          <FloatingBackgroundCard>
            {
              props.userData?.isQuestionAdded == 0
                || props?.userData?.doctorPreAppointment?.questionList?.length == 0
                ?
                <Image
                  source={Images.nodatafound}
                  style={MyquestionsStyles.matchingIcon}
                />
                :
                <View style={MyquestionsStyles.cardWrapper}>
                  <Text style={MyquestionsStyles.sectionTitle}>
                    {t('MyQuestions')} ({props?.userData?.doctorPreAppointment?.questionList?.length}/4)
                  </Text>
                  <FlatList
                    data={props?.userData?.doctorPreAppointment?.questionList}
                    keyExtractor={item => item.id}
                    renderItem={renderQuestionItem}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: (wp * 40) / 100, }}
                  />
                </View>
            }
            {(props?.userData?.doctorPreAppointment?.questionList?.length < 4 || props?.userData?.isQuestionAdded == 0)
              &&
              <TouchableOpacity
                style={MyquestionsStyles.addButton}
                onPress={() => {

                  if (props?.userData?.doctorStaff) {
                    if (
                      props.permissions?.['myquestions']?.add ===
                      true
                    ) {
                      setIsEditMode(false);
                      setEditingQuestionId(null);
                      setIsModalOpen(true);
                      setQuestion('');
                      setOptions(['', '']);
                    } else {
                      setAlertModalVisible(true);
                      return false;
                    }
                  } else {
                    setIsEditMode(false);
                    setEditingQuestionId(null);
                    setIsModalOpen(true);
                    setQuestion('');
                    setOptions(['', '']);
                  }

                }}>
                <Text style={MyquestionsStyles.addButtonText}>
                  {t('AddNewQuestion')}
                </Text>
              </TouchableOpacity>
            }
          </FloatingBackgroundCard>
        </View>

        <AddQuestionModal
          visible={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setIsEditMode(false);
            setEditingQuestionId(null);
            setQuestion('');
            setOptions(['', '']);
          }}
          question={question}
          setQuestion={setQuestion}
          options={options}
          setOptions={setOptions}
          onAddQuestion={handleAddNewQuestion}
          loading={props.loading}
          isEditMode={isEditMode}
        />

        <AvailabilityModal
          heading={
            modalType === "questionerUpdated"
              ? t('QuestionUpdated')
              : modalType === "questionerDelete"
                ? t('QuestionDeleted')
                : t('QuestionAdded')
          }
          isModalOpen={isSuccessModalVisible}
          onClose={() => setIsSuccessModalVisible(false)}
          type={modalType}
        />

        <CustomAlertModal
          visible={alertModalVisible}
          onClose={() => setAlertModalVisible(false)}
          heading={t('AccessDenied')}
          subheading={t('NoPermissionForThisAction')}
        />

        <Loader
          visible={props.loading}
        />

      </ImageBackground>
    </AppWrapper>
  );
};

const mapStateToProps = state => {
  return {
    userId: state.authReducer.userId,
    userData: state.authReducer.userData,
    loading: state.questionerReducer.loading,
    addQuestionerResponseCode: state.questionerReducer.addQuestionerResponseCode,
    addQuestionerData: state.questionerReducer.addQuestionerData,
    errMsg: state.questionerReducer.errMsg,
    permissions: state.authReducer.permissions,

  };
};

const mapDispatchToProps = {
  AddQuestionerAction,
  UpdateUserInfo,
  ClearStatusQuestion,
};
export default connect(mapStateToProps, mapDispatchToProps)(MyquestionsScreen);



