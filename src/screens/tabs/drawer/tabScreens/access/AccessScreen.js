import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
  Switch,
  FlatList,
  Alert,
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
import { AvailabilityModal, BlockUserModal, Loader } from '../../../../../components/modal';
import { AddStaffAction, GetStaffAction, ClearStaffStatus, BlockStaffAction } from '../../../../../Redux/actions';
import { connect } from 'react-redux';
import { MobileNumberInput } from '../../../../../components/input';
import { END_POINT } from '../../../../../Redux/config';
import { getRequest } from '../../../../../Redux/config';
import AppWrapper from '../../../../../components/AppWrapper';
const AccessScreen = props => {
  const t = useTranslation();
  const [countryArr, setCountryArr] = useState([])
  const [phone, setPhone] = useState('');
  const [selectedCode, setSelectedCode] = useState({
    "code": props?.userData?.code,
    "name": 'something',
  } || {});
  const [editingStaffId, setEditingStaffId] = useState(0);
  const [modalMassage, setModalMassage] = useState(t('AccessAdded'))
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isAccessModalVisible, setIsAccessModalVisible] = useState(false);
  const [blockUserModalVisible, setBlockUserModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const permissionKeys = [
    'appointments',
    'agenda',
    'matching',
    'account',
    'bank',
    'location',
    'contract',
    'payments',
    'notifications',
    'questions',
    'access',
    'security',
    'history',
  ];

  const permissionLabels = key => t(key); // use t() only when displaying, not internally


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
    history: false
  });


  const handleRole = async () => {
    console.log(staffData)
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
    if (!password && editingStaffId === 0) {
      ToastMsg(t('PleasePassword'), 'bottom');
      return false;
    }

    const finalPayload = {
      id: editingStaffId || 0,
      userName: fullName,
      email,
      password: editingStaffId === 0 ? password : "Test@123",
      doctorId: props?.userId,
      mobileNo: phone,
      appLanguage: props.appLanguage?.toLowerCase(),
      ...staffData,
    };

    if (editingStaffId == 0) {
      setModalMassage(t('AccessAdded'))
    } else {
      setModalMassage(t('AccessUpdated'))
    }

    try {
      await props.AddStaffAction(finalPayload);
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
      "doctorId": props?.userId,
      "languageType": props.appLanguage?.toLowerCase()
    })
  }
  const fetchDoctorCountry = async () => {
    try {
      const data = await getRequest(END_POINT.getCountry(props?.appLanguage?.toLowerCase()));
      if (data && data?.data) {
        setCountryArr(data?.data)
      }
    } catch (err) {
      console.warn("Error fetching specializations:", err);
    }
  };

  const ClearReducer = async () => {
    await props.ClearStaffStatus()
  }

  const setInitialState = () => {
    setFullName('');
    setEditingStaffId(0);
    setEmail('');
    setPassword('');
    setPhone('')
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
    setModalMassage(t('AccessAdded'))

  }

  useEffect(() => {
    if (props?.addStaffResponseCode && props?.addStaffResponseCode === 200) {
      setIsAccessModalVisible(true);
      setTimeout(() => {
        setInitialState()
        setIsAccessModalVisible(false)
        setModalMassage(t('AccessAdded'))
        getStaffMembers();
      }, 1500);
      ClearReducer();
    } else if (props?.addStaffResponseCode && props?.errMsg !== null) {
      ToastMsg(props?.errMsg, 'bottom')
      ClearReducer();
    }
  }, [props?.addStaffResponseCode])

  useEffect(() => {
    if (props.blockStaffResponseCode === 200) {
      getStaffMembers();
      props.ClearStaffStatus(); // Clean state
    } else if (props.blockStaffResponseCode && props.errMsg) {
      ToastMsg(props.errMsg, 'bottom');
      props.ClearStaffStatus();
    }
  }, [props.blockStaffResponseCode]);


  useEffect(() => {
    fetchDoctorCountry()
    // if (!props.getStaffData) {
    getStaffMembers()
    // }
  }, [])

  const renderUsers = ({ item }) => {
    const allPermissionsGranted = permissionKeys.every(key => item[key]);

    const handleAccessToggle = (newValue) => {
      const updatedPayload = {
        id: item.id,
        userName: item.userName,
        email: item.email,
        password: 'Test@123',
        doctorId: props?.userId,
        mobileNo: item.mobileNo || '',
        appLanguage: props.appLanguage?.toLowerCase(),
      };

      // Set all permissions to true or false based on the switch value
      permissionKeys.forEach(key => {
        updatedPayload[key] = newValue;
      });

      if (newValue) {
        // Turning ON all permissions — show confirmation
        Alert.alert(
          t('ConfirmAllPermissions'),
          '',
          [
            {
              text: t('Cancel'),
              style: 'cancel',
            },
            {
              text: t('OK'),
              onPress: async () => {
                try {
                  setModalMassage(t('AccessUpdated'))
                  await props.AddStaffAction(updatedPayload);
                  getStaffMembers(); // Refresh the list
                } catch (err) {
                  console.log('Failed to update all permissions:', err);
                }
              },
            },
          ],
          { cancelable: true }
        );
      } else {
        // Turning OFF all permissions — directly do it
        setModalMassage(t('AccessUpdated'))
        props.AddStaffAction(updatedPayload)
          .then(() => {
            getStaffMembers();
          })
          .catch(err => {
            console.log('Failed to remove all permissions:', err);
          });
      }
    };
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
            value={allPermissionsGranted}
            onValueChange={handleAccessToggle}
            trackColor={{ false: Colors.grey, true: Colors.blue }}
            thumbColor={allPermissionsGranted ? Colors.white : Colors.light_gray}
          />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={{ fontWeight: 'bold', color: Colors.black }}>
              {item.userName}
            </Text>
            <Text style={{ color: Colors.gray }}>{item.email}</Text>
          </View>
          <View style={{
            width: '25%',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <TouchableOpacity
              onPress={() => {
                setSelectedUser(item)
                setBlockUserModalVisible(true);
                // console.log("test")
              }}
              style={{ padding: 10 }}
            >
              <Image
                source={
                  item?.status === 0 ?
                    Images.blockuser
                    :
                    Images.sucessQuestion
                }
                style={{ width: 16, height: 16, }}
                resizeMode='cover'
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setIsEditing(true);
                setEditingStaffId(item.id);
                setFullName(item.userName);
                setEmail(item.email);
                setPhone(item.mobileNo || '');
                const newPermissions = {};
                permissionKeys.forEach(key => {
                  newPermissions[key] = item[key] ?? false;
                });
                setStaffData(newPermissions);
                setModalMassage(t('AccessUpdated'))
              }}
              style={{ padding: 10 }}
            >
              <Image source={Images.rightArrow} style={[{ width: 16, height: 16 }]} />
            </TouchableOpacity>
          </View>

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

  const BlockUser = async (data) => {
    const payload = {
      id: data.id,
      status: data.status === 1 ? 0 : 1, // Toggle status
    };
    await props.BlockStaffAction(payload);
  };


  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={AccessStyles.background}
        resizeMode="cover">

        {/* <View style={AccessStyles.topView}>
        <TouchableOpacity
          style={AccessStyles.tabNameContainer1}
          onPress={() => {
            if (isEditing) {
              setInitialState()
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
          <Text style={AccessStyles.tabName}>{t('access')}</Text>
        </View>
      </View> */}

        <View style={AccessStyles.header}>
          <View style={AccessStyles.header5}>
            <TouchableOpacity
              style={AccessStyles.backIconContainer}
              onPress={() => {
                if (isEditing) {
                  setIsEditing(false)

                } else {
                  props.navigation.goBack();
                }
              }}>
              <Image
                source={Images.back_Icon}
                style={[
                  AccessStyles.backIcon,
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
            <View style={AccessStyles.centerContainer}>
              <Text style={AccessStyles.tabName}>{t('access')}</Text>
            </View>
          </View>
        </View>


        <View style={AccessStyles.bottomView}>
          <FloatingBackgroundCard>
            {isEditing ? (
              <View style={{ width: '95%', paddingVertical: '5%', }}>
                <CustomTextInput
                  heading={t('FullName')}
                  placeholder={t('EnterFullName')}
                  value={fullName}
                  onChangeText={setFullName}
                  type="text"
                  width="100%"
                  required={true}
                />
                <CustomTextInput
                  heading={t('email')}
                  placeholder={t('enterEmail')}
                  value={email}
                  onChangeText={setEmail}
                  type="email"
                  width="100%"
                  required={true}
                />
                <MobileNumberInput
                  heading={t('mobileNo')}
                  value={phone}
                  onChangePhone={setPhone}
                  selectedCode={selectedCode}
                  onChangeCode={setSelectedCode}
                  countries={countryArr}
                  codeDisable={true}
                  required={true}
                  dropdown={true}
                />
                {editingStaffId === 0 && (
                  <CustomTextInput
                    heading={t('password')}
                    placeholder={t('enterPassword')}
                    value={password}
                    onChangeText={setPassword}
                    type="password"
                    width="100%"
                    required={true}
                  />
                )}
                <View style={{ width: '95%' }}>
                  <Text style={AccessStyles.permissionHeading}>{t('AccessPermission')}</Text>
                </View>
                <FlatList
                  data={permissionKeys}
                  keyExtractor={(item) => item}
                  contentContainerStyle={{ paddingBottom: WindowHeight * 60 / 100, }}
                  showsVerticalScrollIndicator={false}
                  renderItem={({ item }) => (
                    <View style={AccessStyles.permissionItem}>
                      <Text style={AccessStyles.permissionLabel}>
                        {/* {item.charAt(0).toUpperCase() + item.slice(1)} */}
                        {permissionLabels(item).charAt(0).toUpperCase() + permissionLabels(item).slice(1)}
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
                    data={props?.getStaffData}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderUsers}
                    contentContainerStyle={{
                      paddingBottom: 80,
                      marginTop: '5%',
                    }}
                  />
                ) : (
                  <View style={AccessStyles.NoAccessContainer}>
                    <Image
                      source={Images.access_Icon}
                      style={AccessStyles.accessIcon}
                    />
                    <Text style={AccessStyles.NoAddedAccess}>{t('NoStaffRoleAssigned')}</Text>
                  </View>
                )}
              </>
            )}
            <View style={AccessStyles.buttonContainer}>
              <CustomButton
                title={isEditing ? (editingStaffId ? t('UpdateAccess') : t('SaveAccess')) : t('AddAccess')}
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
          heading={modalMassage}
          isModalOpen={isAccessModalVisible}
          onClose={() => {
            setIsAccessModalVisible(false)
          }}
          type={'accessAdded'}
        />
        <Loader
          visible={props.loading}
        />
        <BlockUserModal
          isModalOpen={blockUserModalVisible}
          heading={selectedUser?.status === 1 ? "BlockUserConfirmation" : "UnblockUserConfirmation"}
          image={selectedUser?.status === 1 ? Images.blockuser : Images.sucessQuestion}
          onClose={() => {
            setBlockUserModalVisible(false);
            setSelectedUser(null);
          }}
          onConfirmBlock={(user) => {
            BlockUser(user);
            setBlockUserModalVisible(false);
          }}
          selectedUser={selectedUser}
        />

      </ImageBackground>
    </AppWrapper>
  );
};


const mapStateToProps = state => {
  return {
    userId: state.authReducer.userId,
    loading: state.staffReducer.loading,
    addStaffResponseCode: state.staffReducer.addStaffResponseCode,
    blockStaffResponseCode: state.staffReducer.blockStaffResponseCode,
    errMsg: state.staffReducer.errMsg,
    getStaffData: state.staffReducer.getStaffData?.doctorStaffResponseList,
    userData: state.authReducer.userData,
    appLanguage: state.authReducer.appLanguage,
  };
};
const mapDispatchToProps = {
  AddStaffAction,
  BlockStaffAction,
  GetStaffAction,
  ClearStaffStatus,
};

export default connect(mapStateToProps, mapDispatchToProps)(AccessScreen);
