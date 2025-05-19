import React, {useState} from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import {
  Images,
  Colors,
  Fonts,
  ResponsiveFont,
  WindowWidth as wp,
} from '../../../../../assets';
import {MyquestionsStyles} from './MyquestionsStyles';
import {
  FloatingBackgroundCard,
  ListingCard,
} from '../../../../../components/card';
import {useTranslation} from '../../../../../components/customhooks';
import AddQuestionModal from '../../../../../components/modal/AddQuestionModal';
import {AvailabilityModal} from '../../../../../components/modal';
import {AddQuestionerAction} from '../../../../../Redux/actions';
import {connect} from 'react-redux';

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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);

  const handleAddNewQuestion = () => {
    if (question.trim() && options.filter(o => o.trim()).length >= 2) {
      const reqParam = {
        doctorId: props.userId, // From Redux
        appointmentQuestionList: [
          {
            id: 0,
            questionName: question.trim(),
            questionDescription: '', // Optional, or add description field in modal
            optionRequestList: options
              .filter(o => o.trim())
              .map(opt => ({
                id: 0,
                description: opt.trim(),
              })),
          },
        ],
      };

      props.AddQuestionerAction(reqParam);

      setIsModalOpen(false);
      setQuestion('');
      setOptions(['', '']);
      setIsSuccessModalVisible(true);
      setTimeout(() => setIsSuccessModalVisible(false), 1200);
    } else {
      alert('Please enter a question and at least 2 options.');
    }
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

  const renderQuestionItem = ({item}) => (
    <ListingCard customStyles={MyquestionsStyles.card1}>
      <View style={MyquestionsStyles.questionHeader}>
        <View style={MyquestionsStyles.iconWithText}>
          <Image
            source={Images.questionMarkIcon}
            style={MyquestionsStyles.questionIcon}
          />
          <Text style={MyquestionsStyles.questionText}>{item.question}</Text>
        </View>
        <View style={MyquestionsStyles.actionIcons}>
          <TouchableOpacity
            style={MyquestionsStyles.DeleteButtonContainer}
            onPress={() => {}}>
            <Image
              source={Images.icon_delete}
              style={MyquestionsStyles.actionIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={MyquestionsStyles.ButtonContainer}
            onPress={() => {}}>
            <Image
              source={Images.edit}
              style={MyquestionsStyles.actionIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>
      {item.options.map((option, idx) => (
        <View key={idx} style={MyquestionsStyles.optionBox}>
          <Text style={MyquestionsStyles.optionText}>{option}</Text>
        </View>
      ))}
    </ListingCard>
  );

  return (
    <ImageBackground
      source={Images.backgroundImage}
      style={MyquestionsStyles.background}
      resizeMode="cover">
      <View style={MyquestionsStyles.topView}>
        <TouchableOpacity
          style={MyquestionsStyles.tabNameContainer1}
          onPress={() => props.navigation.goBack()}>
          <Image source={Images.back_Icon} style={MyquestionsStyles.backIcon} />
        </TouchableOpacity>
        <View style={MyquestionsStyles.tabNameContainer}>
          <Text style={MyquestionsStyles.tabName}>My Questions</Text>
        </View>
      </View>

      <View style={MyquestionsStyles.bottomView}>
        <FloatingBackgroundCard>
          <View style={MyquestionsStyles.cardWrapper}>
            <Text style={MyquestionsStyles.sectionTitle}>
              My Questions ({sampleQuestions.length}/4)
            </Text>
            <FlatList
              data={sampleQuestions}
              keyExtractor={item => item.id}
              renderItem={renderQuestionItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{paddingBottom: (wp * 40) / 100}}
            />
          </View>
          <TouchableOpacity
            style={MyquestionsStyles.addButton}
            onPress={() => {
              setIsModalOpen(true);
              setQuestion('');
              setOptions(['', '']);
            }}>
            <Text style={MyquestionsStyles.addButtonText}>
              Add New Question
            </Text>
          </TouchableOpacity>
        </FloatingBackgroundCard>
      </View>

      {/* Add Question Modal */}
      <AddQuestionModal
        visible={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        question={question}
        setQuestion={setQuestion}
        options={options}
        setOptions={setOptions}
        onAddQuestion={handleAddNewQuestion}
        loading={props.loading}
      />
      <AvailabilityModal
        heading={'Question Added'}
        isModalOpen={isSuccessModalVisible}
        onClose={() => {
          setIsSuccessModalVisible(false);
        }}
        type={'questionerAdded'}
      />
    </ImageBackground>
  );
};

const mapStateToProps = state => {
  return {
    userId: state.authReducer.userId,
    loading: state.questionerReducer.loading,
    addQuestionerResponseCode:state.questionerReducer.addQuestionerResponseCode,
    addQuestionerData: state.questionerReducer.addQuestionerData,
    errMsg: state.questionerReducer.errMsg,
  };
};

const mapDispatchToProps = {
  AddQuestionerAction,
};
export default connect(mapStateToProps, mapDispatchToProps)(MyquestionsScreen);
