//import liraries
import React, { Component, useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
  FlatList,
  I18nManager,
} from 'react-native';
import AppWrapper from '../../../../../components/AppWrapper';
import { Images } from '../../../../../assets';
import { ExpertiseStyles } from './ExpertiseStyles';
import { AvailabilityModal, BlockUserModal, CustomAlertModal, Loader } from '../../../../../components/modal';
import { useTranslation } from '../../../../../components/customhooks';
import { CustomTextInput } from '../../../../../components/input';
import {
  AddExpertiseAction,
  ClearExpertieseReducerAction,
  GetExpertiseAction,
} from '../../../../../Redux/actions';
import { connect } from 'react-redux';
import { ToastMsg } from '../../../../../components/Toast';

const ExpertiseScreen = props => {
  const t = useTranslation();
  const [expertiseArray, setExpertiseArray] = useState([]);

  const [conformationModalVisible, setConformationModalVisible] = useState(false);
  const [selectedExpertise, setSelectedExpertise] = useState(null)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [headingForModal, setHeadingForModal] = useState("")
  const [modalType, setModalType] = useState('');
  const [lastAction, setLastAction] = useState(null); // 'add' | 'delete'
  const [alertModalVisible, setAlertModalVisible] = useState(false);


  const handleInputChange = (text, index) => {
    const newArray = [...expertiseArray];
    newArray[index] = { ...newArray[index], name: text };
    setExpertiseArray(newArray);
  };

  const COLORS = ['#FF5733', '#33FF57', '#3357FF', '#FF33A1', '#FFD133']; // pick any set

  const renderExperties = ({ item, index }) => {
    return (
      <View style={ExpertiseStyles.inputCont}>
        {/* Color picker icons */}

        {/* Expertise text input */}
        <CustomTextInput
          placeholder={t('Enter')}
          value={item.name}
          onChangeText={text => handleInputChange(text, index)}
          deleteIconEnable={item.name}
          onPressDelete={() => {
            if (props?.userData?.doctorStaff) {
              if (props.permissions?.['myexpertise']?.delete === true) {
                setSelectedExpertise({ ...item, index });
                setConformationModalVisible(true);
              } else {
                setAlertModalVisible(true);
                return false;
              }
            } else {
              setSelectedExpertise({ ...item, index });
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
        />
        <View style={{ flexDirection: 'row-reverse', width: '95%' }}>
          <Text style={ExpertiseStyles.expertiseHeading}>{t('SelectExpertiseColor')}</Text>
          {COLORS.map((c, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => {
                const newArray = [...expertiseArray];
                newArray[index] = { ...newArray[index], color: c };
                setExpertiseArray(newArray);
              }}
              style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                marginRight: 8,
                backgroundColor: c,
                borderWidth: item.color === c ? 2 : 0,
                borderColor: '#000',
              }}
            />
          ))}
        </View>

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

  const submitExpertiseToServer = updatedArray => {
    const payload = {
      id: props?.userData?.id,
      doctorId: props?.userData?.id,
      languageType: props?.appLanguage || 'en',
      expertiseName: updatedArray,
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
    if (props?.userData?.doctorStaff) {
      if (!(props.permissions?.['myexpertise']?.update && props.permissions?.['myexpertise']?.add)) {
        setAlertModalVisible(true);
        return;
      }
    }

    // trim names only
    const trimmedExpertise = expertiseArray.map(item => ({
      ...item,
      name: item.name.trim()
    }));

    // original data also in object form
    const originalExpertise = (props.getExpertiseData || []).map(item =>
      typeof item === 'string'
        ? { name: item, color: COLORS[0] }
        : { name: item.name.trim(), color: item.color || COLORS[0] }
    );

    // 1. Empty field check
    if (trimmedExpertise.some(item => item.name === '')) {
      ToastMsg(t("PleaseFillAllFields"), 'bottom');
      return;
    }

    // 2. Color check (if required)
    if (trimmedExpertise.some(item => !item.color)) {
      ToastMsg(t("PleaseSelectAColor"), 'bottom');
      return;
    }

    // 3. Compare with original (deep check)
    if (JSON.stringify(trimmedExpertise) === JSON.stringify(originalExpertise)) {
      ToastMsg(t("NoChangesToUpdate"), 'bottom');
      return;
    }

    setLastAction('add');
    submitExpertiseToServer(trimmedExpertise);
  };


  useEffect(() => {
    props.GetExpertiseAction({
      id: props.userData?.id,
      appLanguage: props.appLanguage || 'en',
    });
  }, []);

  // Initial expertise state should always be [{ name: '', color: defaultColor }]
  useEffect(() => {
    if (props.getExpertiseData && Array.isArray(props.getExpertiseData)) {
      const expertise = props.getExpertiseData.map(item =>
        typeof item === 'string'
          ? { name: item, color: COLORS[0] } // fallback for old data
          : { name: item.name, color: item.color || COLORS[0] }
      );
      setExpertiseArray(expertise.length > 0 ? expertise : [{ name: '', color: COLORS[0] }]);
    } else {
      setExpertiseArray([{ name: '', color: COLORS[0] }]);
    }
  }, [props.getExpertiseData]);


  useEffect(() => {
    if (props.addExpertiseResponseCode === 200) {
      if (lastAction === 'add') {
        showAvailabilityModal(t("ExpertiseUpdated"), 'expertise');
      } else if (lastAction === 'delete') {
        showAvailabilityModal(t("ExpertiseDeleted"), 'questionerDelete');
      }

      props.ClearExpertieseReducerAction();

      props.GetExpertiseAction({
        id: props.userData?.id,
        appLanguage: props.appLanguage || 'en',
      });

      setLastAction(null);
    }
  }, [props.addExpertiseResponseCode]);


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
            contentContainerStyle={{
              flexGrow: 1,
              // paddingBottom:'30%'
            }}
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
                      if (
                        props.permissions?.['myexpertise']?.delete ===
                        true
                      ) {
                        setExpertiseArray([...expertiseArray, ''])
                      } else {
                        setAlertModalVisible(true);
                        return false;
                      }
                    } else {
                      setExpertiseArray([...expertiseArray, ''])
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
                ListFooterComponent={
                  renderFooter()
                }
              />
            </View>
          </ScrollView>
        </View>
        {props.loading && <Loader />}
        <BlockUserModal
          isModalOpen={conformationModalVisible}
          heading={"DeleteExpertiseConfirmation"}
          image={Images.deleteCover}
          onClose={() => {
            setConformationModalVisible(false);
            setSelectedExpertise(null);
          }}
          onConfirmBlock={() => {
            const updatedArray = [...expertiseArray];
            updatedArray.splice(expertiseArray.indexOf(selectedExpertise), 1);
            setExpertiseArray(updatedArray);
            setLastAction('delete'); // <-- mark action
            submitExpertiseToServer(updatedArray);
            setConformationModalVisible(false);
          }}

          selectedUser={selectedExpertise}
        />
        <AvailabilityModal
          icon='success'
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
  getExpertiseData: state.expertiseReducer.getExpertiseData?.expertiseName || [],
  loading: state.expertiseReducer.loading,
  permissions: state.authReducer.permissions,

});

const mapDispatchToProps = {
  AddExpertiseAction,
  GetExpertiseAction,
  ClearExpertieseReducerAction
};

export default connect(mapStateToProps, mapDispatchToProps)(ExpertiseScreen);
