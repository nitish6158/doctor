//import liraries
import React, {Component, useState, useEffect} from 'react';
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
import {Images} from '../../../../../assets';
import {ExpertiseStyles} from './ExpertiseStyles';
import {Loader} from '../../../../../components/modal';
import {useTranslation} from '../../../../../components/customhooks';
import {CustomTextInput} from '../../../../../components/input';
import {
  AddExpertiseAction,
  GetExpertiseAction,
} from '../../../../../Redux/actions';
import {connect} from 'react-redux';

const ExpertiseScreen = props => {
  const t = useTranslation();
  // const [expertiseArray, setExpertiseArray] = useState([t('Cardiology')]);
  const [expertiseArray, setExpertiseArray] = useState([]);

  useEffect(() => {
    props.GetExpertiseAction({
      id: props.userData?.id,
      appLanguage: props.appLanguage || 'en',
    });
  }, []);

  // Set expertise array when data is fetched
  useEffect(() => {
    if (
      props.getExpertiseData &&
      Array.isArray(props.getExpertiseData.expertiseName)
    ) {
      setExpertiseArray(props.getExpertiseData.expertiseName);
    }
  }, [props.getExpertiseData]);

  

  const handleInputChange = (text, index) => {
    const newArray = [...expertiseArray];
    newArray[index] = text;
    setExpertiseArray(newArray);
  };

  const handleDelete = index => {
    const newArray = [...expertiseArray];
    newArray.splice(index, 1);
    setExpertiseArray(newArray);
  };

  const renderExperties = ({item, index}) => {
    return (
      <View style={ExpertiseStyles.inputCont}>
        <CustomTextInput
          placeholder={t('Enter')}
          value={item}
          onChangeText={text => handleInputChange(text, index)}
          deleteIconEnable={true}
          onPressDelete={() => handleDelete(index)}
          width="100%"
          icon={false}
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

  const handleAddExpertise = () => {
    const expertiseData = {
      id: props?.userData?.id,
      doctorId: props?.userData?.id,
      languageType: props?.appLanguage || 'en',
      expertiseName: expertiseArray,
    };
    props.AddExpertiseAction(expertiseData);
  };
  useEffect(() => {
    if (props.addExpertiseData?.status === 200) {
      ToastAndroid.show('Expertise updated successfully!', ToastAndroid.SHORT);
      // Optionally refresh the list
      props.GetExpertiseAction({
        id: props.userData?.id,
        appLanguage: props.appLanguage || 'en',
      });
    }
  }, [props.addExpertiseData]);

  useEffect(() => {
    if (
      props.addExpertiseData &&
      Array.isArray(props.addExpertiseData.expertiseName)
    ) {
      setExpertiseArray(props.addExpertiseData.expertiseName);
    }
  }, [props.addExpertiseData]);

  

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
                    setExpertiseArray([...expertiseArray, '']);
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
                  expertiseArray.length > 0 &&
                  expertiseArray.every(item => item.trim() !== '')
                    ? renderFooter()
                    : null
                }
              />
            </View>
          </ScrollView>
        </View>
        {props.loading && <Loader />}
      </ImageBackground>
    </AppWrapper>
  );
};

const mapStateToProps = state => ({
  userData: state.authReducer.userData,
  userId: state.authReducer.userId,
  appLanguage: state.authReducer.appLanguage,
  addExpertiseData: state.expertiseReducer.addExpertiseData,
  getExpertiseData: state.expertiseReducer.getExpertiseData,
  loading: state.expertiseReducer.loading, // add this
});

const mapDispatchToProps = {
  AddExpertiseAction,
  GetExpertiseAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(ExpertiseScreen);
