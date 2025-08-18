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
    if (expertiseArray[index] === text) return;
    const newArray = [...expertiseArray];
    newArray[index] = text;
    setExpertiseArray(newArray);
  };

  const renderExperties = ({ item, index }) => {
    return (
      <View style={ExpertiseStyles.inputCont}>
        <CustomTextInput
          placeholder={t('Enter')}
          value={item}
          onChangeText={text => handleInputChange(text, index)}
          deleteIconEnable={item}
          onPressDelete={() => {
            if (props?.userData?.doctorStaff) {
              if (
                props.permissions?.['myexpertise']?.delete ===
                true
              ) {
                setSelectedExpertise(item);
                setConformationModalVisible(true)
              } else {
                setAlertModalVisible(true);
                return false;
              }
            } else {
              setSelectedExpertise(item);
              setConformationModalVisible(true)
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
      if (
        props.permissions?.['myexpertise']?.update ===
        true
        &&
        props.permissions?.['myexpertise']?.add ===
        true
      ) {
      } else {
        setAlertModalVisible(true);
        return false;
      }
    }
    const trimmedExpertise = expertiseArray.map(item => item.trim());
    const originalExpertise = (props.getExpertiseData || []).map(item => item.trim());

    if (JSON.stringify(trimmedExpertise) === JSON.stringify(originalExpertise)) {
      ToastMsg(t("NoChangesToUpdate"), 'bottom');
      return;
    }

    const hasEmptyNewEntry = trimmedExpertise.some((item, index) => {
      const isNew = !originalExpertise.includes(item) && index >= originalExpertise.length;
      return isNew && item === '';
    });

    if (hasEmptyNewEntry) {
      ToastMsg(t("PleaseFillNewExpertise"), 'bottom');
      return;
    }

    if (trimmedExpertise.some(item => item === '')) {
      ToastMsg(t("PleaseFillAllFields"), 'bottom');
      return;
    }

    setLastAction('add'); // <-- mark action
    submitExpertiseToServer(trimmedExpertise);
  };



  useEffect(() => {
    props.GetExpertiseAction({
      id: props.userData?.id,
      appLanguage: props.appLanguage || 'en',
    });
  }, []);

  useEffect(() => {
    if (props.getExpertiseData && Array.isArray(props.getExpertiseData)) {
      const expertise = props.getExpertiseData;
      setExpertiseArray(expertise.length > 0 ? expertise : ['']);
    } else {
      // No data from backend or reducer — show one empty input
      setExpertiseArray(['']);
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
