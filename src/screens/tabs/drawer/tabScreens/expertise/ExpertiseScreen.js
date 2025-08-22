//import liraries
import React, {useState, useEffect} from 'react';
import {
  View,
  ScrollView,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
  FlatList,
  I18nManager,
  Modal,
} from 'react-native';
import AppWrapper from '../../../../../components/AppWrapper';
import {Images} from '../../../../../assets';
import {ExpertiseStyles} from './ExpertiseStyles';
import {
  AvailabilityModal,
  BlockUserModal,
  CustomAlertModal,
  Loader,
} from '../../../../../components/modal';
import {useTranslation} from '../../../../../components/customhooks';
import {CustomTextInput} from '../../../../../components/input';
import {
  AddExpertiseAction,
  ClearExpertieseReducerAction,
  GetExpertiseAction,
} from '../../../../../Redux/actions';
import {connect} from 'react-redux';
import {ToastMsg} from '../../../../../components/Toast';
import WheelColorPicker from 'react-native-wheel-color-picker';
import {Colors} from '../../../../../assets';
const ExpertiseScreen = props => {
  const t = useTranslation();
  const [expertiseArray, setExpertiseArray] = useState([]);
  // add one more state
  const [tempColor, setTempColor] = useState('#FF0000');

  const [conformationModalVisible, setConformationModalVisible] =
    useState(false);
  const [selectedExpertise, setSelectedExpertise] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [headingForModal, setHeadingForModal] = useState('');
  const [modalType, setModalType] = useState('');
  const [lastAction, setLastAction] = useState(null); // 'add' | 'delete'
  const [alertModalVisible, setAlertModalVisible] = useState(false);

  // color picker states
  const [colorPickerVisible, setColorPickerVisible] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [selectedColor, setSelectedColor] = useState(Colors.blue); // temp color

  const handleInputChange = (text, index) => {
    const newArray = [...expertiseArray];
    newArray[index] = {...newArray[index], name: text};
    setExpertiseArray(newArray);
  };

  const openColorPicker = index => {
    setCurrentIndex(index);

    // keep the previously saved color if available
    const currentColor = expertiseArray[index]?.color;
    setSelectedColor(currentColor || Colors.blue); // fallback red instead of always black

    setColorPickerVisible(true);
  };

  const renderExperties = ({item, index}) => {
    return (
      <View style={ExpertiseStyles.inputCont}>
        {/* Expertise text input */}
        <CustomTextInput
          placeholder={t('Enter')}
          value={item.name}
          onChangeText={text => handleInputChange(text, index)}
          deleteIconEnable={item.name}
          onPressDelete={() => {
            if (props?.userData?.doctorStaff) {
              if (props.permissions?.['myexpertise']?.delete === true) {
                setSelectedExpertise({...item, index});
                setConformationModalVisible(true);
              } else {
                setAlertModalVisible(true);
                return false;
              }
            } else {
              setSelectedExpertise({...item, index});
              setConformationModalVisible(true);
            }
          }}
          width="100%"
          icon={false}
          editable={
            props?.userData?.doctorStaff
              ? props?.permissions?.['myexpertise']?.update === true
              : true
          }
          calledFromExpertise={true}
          expertiseColor={item.color || Colors.blue}
          onPressSelectExpertise={() => {
            openColorPicker(index);
          }}
          textValue={t('SelectExpertiseColor')}
        />

        {/* Color Picker Trigger (whole row touchable) */}
        {/* <TouchableOpacity
          style={{
            flexDirection: 'row-reverse',
            width: '95%',
            alignItems: 'center',
            marginTop: 8,
          }}
          onPress={() => openColorPicker(index)}>
          <Text style={ExpertiseStyles.expertiseHeading}>
            {t('SelectExpertiseColor')}
          </Text>
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              marginRight: 8,
              backgroundColor: item.color || '#ccc', // 👈 update this line
              borderWidth: 2,
              borderColor: '#000',
            }}
          />
        </TouchableOpacity> */}
      </View>
    );
  };

  const renderFooter = () => (
    <TouchableOpacity
      onPress={handleAddExpertise}
      style={ExpertiseStyles.button}>
      <Text style={ExpertiseStyles.buttonText}>{t('AddExpertise')}</Text>
    </TouchableOpacity>
  );

  // const submitExpertiseToServer = updatedArray => {
  //   const payload = {
  //     id: props?.userData?.id,
  //     doctorId: props?.userData?.id,
  //     languageType: props?.appLanguage || 'en',
  //     expertiseName: updatedArray,
  //   };
  //   props.AddExpertiseAction(payload);
  // };

  const submitExpertiseToServer = updatedArray => {
    const payload = {
      id: props?.userData?.id,
      doctorId: props?.userData?.id,
      languageType: props?.appLanguage || 'en',
      expertiseName: updatedArray.map(item => ({
        expertiseName: item.name, // 👈 fix: backend wants "expertiseName"
        color: item.color,
      })),
    };

    props.AddExpertiseAction(payload);
  };

  const showAvailabilityModal = (heading, type) => {
    setHeadingForModal(heading);
    setIsModalOpen(true);
    setModalType(type);

    setTimeout(() => {
      setIsModalOpen(false);
    }, 1000);
  };
  const handleAddExpertise = () => {
    // Ensure expertiseArray is always an array
    const safeArray = Array.isArray(expertiseArray) ? expertiseArray : [];

    // Map safely
    const trimmedExpertise = safeArray.map(item => {
      if (!item) {
        return {name: '', color: Colors.blue}; // fallback if item is null/undefined
      }
      return {
        ...item,
        name: typeof item.name === 'string' ? item.name.trim() : '',
      };
    });

    // Validate
    if (trimmedExpertise.some(item => item.name === '')) {
      ToastMsg(t('PleaseFillAllFields'), 'bottom');
      return;
    }
       setLastAction('add');

    // Submit to server
    submitExpertiseToServer(trimmedExpertise);
  };

  // const handleAddExpertise = () => {
  //   if (props?.userData?.doctorStaff) {
  //     if (
  //       !(
  //         props.permissions?.['myexpertise']?.update &&
  //         props.permissions?.['myexpertise']?.add
  //       )
  //     ) {
  //       setAlertModalVisible(true);
  //       return;
  //     }
  //   }

  //   const trimmedExpertise = expertiseArray.map(item => ({
  //     ...item,
  //     name: (item.name || '').trim(),
  //   }));

  //   const originalExpertise = (props.getExpertiseData || []).map(item =>
  //     typeof item === 'string'
  //       ? {name: item, color: Colors.blue}
  //       : {name: item.name.trim(), color: item.color || Colors.blue},
  //   );

  //   if (trimmedExpertise.some(item => item.name === '')) {
  //     ToastMsg(t('PleaseFillAllFields'), 'bottom');
  //     return;
  //   }

  //   if (trimmedExpertise.some(item => !item.color)) {
  //     ToastMsg(t('PleaseSelectAColor'), 'bottom');
  //     return;
  //   }

  //   if (
  //     JSON.stringify(trimmedExpertise) === JSON.stringify(originalExpertise)
  //   ) {
  //     ToastMsg(t('NoChangesToUpdate'), 'bottom');
  //     return;
  //   }

  //   setLastAction('add');
  //   submitExpertiseToServer(trimmedExpertise);
  // };

  useEffect(() => {
    props.GetExpertiseAction({
      id: props.userData?.id,
      appLanguage: props.appLanguage || 'en',
    });
  }, []);

  useEffect(() => {
    if (props.getExpertiseData && Array.isArray(props.getExpertiseData)) {
      const expertise = props.getExpertiseData.map(item =>
        typeof item === 'string'
          ? {name: item, color: Colors.blue}
          : {name: item.name, color: item.color || Colors.blue},
      );
      setExpertiseArray(
        expertise.length > 0 ? expertise : [{name: '', color: Colors.blue}],
      );
    } else {
      setExpertiseArray([{name: '', color: Colors.blue}]);
    }
  }, [props.getExpertiseData]);

  useEffect(() => {
    if (props.addExpertiseResponseCode === 200) {
      if (lastAction === 'add') {
        // showAvailabilityModal(t('ExpertiseUpdated'), 'expertise');
        showAvailabilityModal(t('ExpertiseAdded'), 'ExpertiseUpdated');
      } else if (lastAction === 'delete') {
        showAvailabilityModal(t('ExpertiseDeleted'), 'questionerDelete');
      }

      props.ClearExpertieseReducerAction();

      props.GetExpertiseAction({
        id: props.userData?.id,
        appLanguage: props.appLanguage || 'en',
      });

      setLastAction(null);
    }
  }, [props.addExpertiseResponseCode]);

  const normalizeExpertise = data => {
    if (!data) return [{name: '', color: Colors.blue}];

    let rawArray = [];

    if (Array.isArray(data)) {
      rawArray = data;
    } else if (data?.expertiseName && Array.isArray(data.expertiseName)) {
      rawArray = data.expertiseName;
    } else if (data?.data && Array.isArray(data.data)) {
      rawArray = data.data;
    }

    const normalized = rawArray.map(item => {
      if (typeof item === 'string') {
        return {name: item, color: Colors.blue};
      }
      return {
        name: item.name || item.expertiseName || '',
        color: item.color || item.expertiseColor || Colors.blue,
      };
    });

    return normalized.length ? normalized : [{name: '', color: Colors.blue}];
  };

  useEffect(() => {
    setExpertiseArray(normalizeExpertise(props.getExpertiseData));
  }, [props.getExpertiseData]);

  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={ExpertiseStyles.background}
        resizeMode="cover">
        <View style={ExpertiseStyles.header}>
          <View style={ExpertiseStyles.header5}>
            <TouchableOpacity
              style={ExpertiseStyles.backIconContainer}
              onPress={() => {
                props.navigation.goBack();
              }}>
              <Image
                source={Images.back_Icon}
                style={[
                  ExpertiseStyles.backIcon,
                  {
                    transform: [
                      {
                        scaleX: I18nManager.isRTL ? -1 : 1,
                      },
                    ],
                  },
                ]}
              />
            </TouchableOpacity>
            <View style={ExpertiseStyles.centerContainer}>
              <Text style={ExpertiseStyles.tabName}>{t('MyExpertise')}</Text>
            </View>
          </View>
        </View>

        <View style={ExpertiseStyles.bottomView}>
          <ScrollView
            contentContainerStyle={{flexGrow: 1}}
            showsVerticalScrollIndicator={false}>
            <View style={ExpertiseStyles.floaterContainer}>
              <View style={ExpertiseStyles.templateImg}>
                <Image
                  source={Images.expertise}
                  style={ExpertiseStyles.template}
                />
              </View>
              <View style={ExpertiseStyles.headingCont}>
                <Text style={ExpertiseStyles.heading}>
                  {t('WhatTreatmentsOrProcedures')}
                </Text>
              </View>

              <View style={ExpertiseStyles.heading2}>
                <Text style={ExpertiseStyles.slotText2}>{t('Expertise')}</Text>
                <TouchableOpacity
                  onPress={() => {
                    if (props?.userData?.doctorStaff) {
                      if (props.permissions?.['myexpertise']?.delete === true) {
                        setExpertiseArray([
                          ...expertiseArray,
                          {name: '', color: Colors.blue}, // 👈 default blue instead of black
                        ]);
                      } else {
                        setAlertModalVisible(true);
                        return false;
                      }
                    } else {
                      setExpertiseArray([
                        ...expertiseArray,
                        {name: '', color: Colors.blue}, // 👈 default blue instead of black
                      ]);
                    }
                  }}>
                  <Image
                    source={Images.icon_plus}
                    style={ExpertiseStyles.iconStyle}
                  />
                </TouchableOpacity>
              </View>

              <FlatList
                data={expertiseArray}
                renderItem={renderExperties}
                contentContainerStyle={ExpertiseStyles.listContainer}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
                ListFooterComponent={renderFooter()}
              />
              {console.log(expertiseArray)}
            </View>
          </ScrollView>
        </View>

        {/* Modals */}
        {props.loading && <Loader />}
        <BlockUserModal
          isModalOpen={conformationModalVisible}
          heading={'DeleteExpertiseConfirmation'}
          image={Images.deleteCover}
          onClose={() => {
            setConformationModalVisible(false);
            setSelectedExpertise(null);
          }}
          onConfirmBlock={() => {
            const updatedArray = [...expertiseArray];
            updatedArray.splice(selectedExpertise.index, 1);
            setExpertiseArray(updatedArray);
            setLastAction('delete');
            submitExpertiseToServer(updatedArray);
            setConformationModalVisible(false);
          }}
          selectedUser={selectedExpertise}
        />
        <AvailabilityModal
          icon="success"
          heading={headingForModal}
          isModalOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          type={modalType}
        />
        <CustomAlertModal
          visible={alertModalVisible}
          onClose={() => setAlertModalVisible(false)}
          heading={t('AccessDenied')}
          subheading={t('NoPermissionForThisAction')}
        />

        {/* Color Picker Modal */}
        <Modal
          visible={colorPickerVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setColorPickerVisible(false)}>
          <View style={ExpertiseStyles.modalOverlay}>
            <View style={ExpertiseStyles.modalCard}>
              <Text style={ExpertiseStyles.modalTitle}>
                {t('Pick a Color')}
              </Text>

              <View style={ExpertiseStyles.wheelContainer}>
                <WheelColorPicker
                  color={selectedColor} // starting color
                  onColorChange={color => setTempColor(color)} // live hex updates
                  onColorChangeComplete={color => {
                    // final hex after release
                    console.log('Picked:', color);
                    setTempColor(color);
                  }}
                  thumbSize={30}
                  sliderSize={30}
                  noSnap={true}
                  row={false}
                  swatches={false}
                  style={{flex: 1, width: '100%', height: 200}} // 👈 IMPORTANT
                />
              </View>

              <View style={ExpertiseStyles.modalButtonRow}>
                <TouchableOpacity
                  onPress={() => {
                    if (currentIndex !== null) {
                      const newArray = [...expertiseArray];
                      newArray[currentIndex] = {
                        ...newArray[currentIndex],
                        color: tempColor, // ✅ now real hex like "#FF5733"
                      };
                      setExpertiseArray(newArray);
                      setSelectedColor(tempColor);
                    }
                    setColorPickerVisible(false);
                  }}
                  style={[
                    ExpertiseStyles.modalButton,
                    {backgroundColor: tempColor}, // ✅ button also shows live color
                  ]}>
                  <Text style={ExpertiseStyles.modalButtonText}>
                    {t('Done')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setColorPickerVisible(false)}
                  style={[
                    ExpertiseStyles.modalButton,
                    {backgroundColor: '#999'},
                  ]}>
                  <Text style={ExpertiseStyles.modalButtonText}>
                    {t('Cancel')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ImageBackground>
    </AppWrapper>
  );
};

const mapStateToProps = state => ({
  userData: state.authReducer.userData,
  userId: state.authReducer.userId,
  appLanguage: state.authReducer.appLanguage,
  addExpertiseData: state.expertiseReducer.addExpertiseData,
  addExpertiseResponseCode: state.expertiseReducer.addExpertiseResponseCode,
  getExpertiseData:
    state.expertiseReducer.getExpertiseData?.expertiseName || [],
  loading: state.expertiseReducer.loading,
  permissions: state.authReducer.permissions,
});

const mapDispatchToProps = {
  AddExpertiseAction,
  GetExpertiseAction,
  ClearExpertieseReducerAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(ExpertiseScreen);
