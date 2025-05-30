import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
  Switch,
  FlatList,
} from 'react-native';
import { I18nManager } from 'react-native';
import { Images, Colors, Fonts, ResponsiveFont, WindowWidth, WindowHeight } from '../../../../../assets';
import { AccessStyles } from './AccessStyles';
import {
  FloatingBackgroundCard,
  ListingCard,
} from '../../../../../components/card';
import { useTranslation } from '../../../../../components/customhooks';
import { CustomTextInput } from '../../../../../components/input';
import { CustomButton } from '../../../../../components/button';
import { ToastMsg } from '../../../../../components/Toast';
import {
  validateEmail,
  validateFirstName,
  validateUserName,
} from '../../../../../utility/Validator';
import { AvailabilityModal } from '../../../../../components/modal';
import { AddStaffAction, GetStaffAction } from '../../../../../Redux/actions';
import { connect } from 'react-redux';
const AccessScreen = props => {
  const t = useTranslation();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isAccessModalVisible, setIsAccessModalVisible] = useState(false);
  const permissionKeys = [
    t('appointments'),
    t('agenda'),
    t('matching'),
    t('account'),
    t('bank'),
    t('location'),
    t('contract'),
    t('payments'),
    t('notifications'),
    t('questions'),
    t('access'),
    t('security'),
    t('chat'),
    t('call'),
  ];
  
  const [staffData, setStaffData] = useState({
    appointments: false,
    agenda: false,
    matching: false,
    account: false,
    bank: false,
    location: false,
    contract: false,
    payments: false,
    notifications: false,
    questions: false,
    access: false,
    security: false,
    chat: false,
    call: false,
  });


  const handleRole = async () => {
    if (!fullName) {
      ToastMsg('Please Enter Full Name', 'bottom');
      return false;
    }
    if (!validateUserName(fullName)) {
      ToastMsg('Enter Valid Full Name', 'bottom');
      return false;
    }
    if (!email) {
      ToastMsg(t('PleaseEmailId'), 'bottom');
      return false;
    }
    if (!validateEmail(email)) {
      ToastMsg(t('ValidEmailId'), 'bottom');
      return false;
    }
    if (!password) {
      ToastMsg(t('PleasePassword'), 'bottom');
      return false;
    }

    const finalPayload = {
      id: '', // Add if needed
      userName: fullName,
      email,
      password,
      doctorId: props?.userId,
      mobileNo: '', // Add if applicable
      ...staffData,
    };

    try {
      console.log(finalPayload)
      await props.AddStaffAction(finalPayload);
      setIsAccessModalVisible(true);
      setTimeout(() => {
        setIsAccessModalVisible(false);
        setFullName('');
        setEmail('');
        setPassword('');
        setStaffData({
          appointments: false,
          agenda: false,
          matching: false,
          account: false,
          bank: false,
          location: false,
          contract: false,
          payments: false,
          notifications: false,
          questions: false,
          access: false,
          security: false,
          chat: false,
          call: false,
        });
        setIsEditing(false);
        getStaffMembers();
      }, 3000);
    } catch (err) {
      console.log('Add staff error:', err);
    }
  };


  const getStaffMembers = async () => {
    await props.GetStaffAction({
      "pageIndex": 0,
      "pageSize": 500,
      "searchText": "",
      "status": 0,
      "direction": "",
      "filterByFieldName": "",
      "doctorId": props?.userId
    })
  }

  useEffect(() => {
    if (!props.getStaffData) {
      getStaffMembers()
    }
  }, [])

  const renderUsers = ({ item }) => {
    return (
      <ListingCard customStyles={AccessStyles.card}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}>
          <Switch
            value={item.access}
            onValueChange={value => {
              // Optional: handle toggle logic
            }}
            trackColor={{ false: Colors.grey, true: Colors.blue }}
            thumbColor={item.access ? Colors.white : Colors.light_gray}
          />

          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={{ fontWeight: 'bold', color: Colors.black }}>
              {item.name}
            </Text>
            <Text style={{ color: Colors.gray }}>{item.email}</Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              // Optional: handle permission view/edit
            }}>
            <Image source={Images.rightArrow} style={{ width: 16, height: 16 }} />
          </TouchableOpacity>
        </View>
      </ListingCard>
    );
  };
  const togglePermission = (key, value) => {
    setStaffData(prev => ({
      ...prev,
      [key]: value,
    }));
  };
  const updateField = (key, value) => {
    setStaffData(prev => ({
      ...prev,
      [key]: value,
    }));
  };


  return (
    <ImageBackground
      source={Images.backgroundImage}
      style={AccessStyles.background}
      resizeMode="cover">
      <View style={AccessStyles.topView}>
        <TouchableOpacity
          style={AccessStyles.tabNameContainer1}
          onPress={() => {
            if (isEditing) {
              setIsEditing(false)
            } else {
              props.navigation.goBack()
            }
          }}>
          <Image source={Images.back_Icon} style={[AccessStyles.backIcon, {
            transform: [
              {
                scaleX: I18nManager.isRTL ? -1 : 1
              }]
          }]} />
        </TouchableOpacity>
        <View style={AccessStyles.tabNameContainer}>
          <Text style={AccessStyles.tabName}>Access</Text>
        </View>
      </View>

      <View style={AccessStyles.bottomView}>
        <FloatingBackgroundCard>
          {isEditing ? (
            <View style={{ width: '95%', paddingVertical: '5%', }}>
              <CustomTextInput
                heading={'Full Name'}
                placeholder={'Enter Full Name'}
                value={fullName}
                onChangeText={setFullName}
                type="text"
                width="100%"
              />
              <CustomTextInput
                heading={t('email')}
                placeholder={t('enterEmail')}
                value={email}
                onChangeText={setEmail}
                type="email"
                width="100%"
              />
              <CustomTextInput
                heading={t('password')}
                placeholder={t('enterPassword')}
                value={password}
                onChangeText={setPassword}
                type="password"
                width="100%"
              />

              <View style={{ width: '95%' }}>
                <Text style={AccessStyles.permissionHeading}>
                  Access Permission
                </Text>
              </View>
              <FlatList
                data={permissionKeys}
                keyExtractor={(item) => item}
                contentContainerStyle={{ paddingBottom: WindowHeight * 60 / 100, }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <View style={AccessStyles.permissionItem}>
                    <Text style={AccessStyles.permissionLabel}>
                      {item.charAt(0).toUpperCase() + item.slice(1)}
                    </Text>
                    <Switch
                      value={staffData[item]}
                      onValueChange={(newValue) => togglePermission(item, newValue)}
                      trackColor={{ false: Colors.grey, true: Colors.blue }}
                      thumbColor={staffData[item] ? Colors.white : Colors.light_gray}
                    />
                  </View>
                )}
              />


            </View>
          ) : (
            <>
              {props.getStaffData?.length > 0 ? (
                <FlatList
                  data={props?.getStaffDatagetStaffData}
                  keyExtractor={item => item.id.toString()}
                  renderItem={renderUsers}
                  contentContainerStyle={{ paddingBottom: 80, marginTop: '5%', }}
                />
              ) : (
                <View style={AccessStyles.NoAccessContainer}>
                  <Image
                    source={Images.access_Icon}
                    style={AccessStyles.accessIcon}
                  />
                  <Text style={AccessStyles.NoAddedAccess}>
                    You haven't added a role to your employee
                  </Text>
                </View>
              )}
            </>
          )}
          <View style={AccessStyles.buttonContainer}>
            <CustomButton
              title={isEditing ? 'Save Access' : 'Add Access'}
              onPress={() => {
                if (isEditing) {
                  handleRole();
                } else {
                  setIsEditing(true);
                }
              }}
              backgroundColor={Colors.blue}
              textColor={Colors.white}
              width="95%"
            />
          </View>

        </FloatingBackgroundCard>
      </View>
      <AvailabilityModal
        heading={'Access Added'}
        isModalOpen={isAccessModalVisible}
        onClose={() => {
          setIsAccessModalVisible(false)
        }}
        type={'accessAdded'}
      />

    </ImageBackground>
  );
};


const mapStateToProps = state => {
  return {
    userId: state.authReducer.userId,
    loading: state.staffReducer.loading,
    addStaffResponseCode: state.staffReducer.addStaffResponseCode,
    getStaffData: state.staffReducer.getStaffData,
  };
};
const mapDispatchToProps = {
  AddStaffAction,
  GetStaffAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(AccessScreen);
