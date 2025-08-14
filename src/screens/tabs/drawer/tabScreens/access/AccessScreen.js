import React, {useEffect, useState} from 'react';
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
import {I18nManager} from 'react-native';
import {
  Images,
  Colors,
  Fonts,
  ResponsiveFont,
  WindowWidth,
  WindowHeight,
} from '../../../../../assets';
import {AccessStyles} from './AccessStyles';
import {
  FloatingBackgroundCard,
  ListingCard,
} from '../../../../../components/card';
import {useTranslation} from '../../../../../components/customhooks';
import {CustomTextInput} from '../../../../../components/input';
import {CustomButton} from '../../../../../components/button';
import {ToastMsg} from '../../../../../components/Toast';
import {
  validateEmail,
  validateFirstName,
  validateUserName,
} from '../../../../../utility/Validator';
import {
  AvailabilityModal,
  BlockUserModal,
  Loader,
} from '../../../../../components/modal';
import {
  AddStaffAction,
  GetStaffAction,
  ClearStaffStatus,
  BlockStaffAction,
  CreateRoleAction,
  CreateStaffAction,
  FetchCreatedRoleAction,
  FetchCreatedStaffAction,
} from '../../../../../Redux/actions';
import {connect} from 'react-redux';
import {MobileNumberInput} from '../../../../../components/input';
import {END_POINT} from '../../../../../Redux/config';
import {getRequest} from '../../../../../Redux/config';
import AppWrapper from '../../../../../components/AppWrapper';
import AllRoles from './AllRoles';
import AllStaff from './AllStaff';
import RoleCreation from './RoleCreation';
import StaffCreation from './StaffCreation';
import {ToggleButton} from '../../../../../components/button';
const AccessScreen = props => {
  const t = useTranslation();
  const [isRoleTabActive, setIsRoleTabActive] = useState(true);
  const [isRoleCraationTabActive, setIsRoleCraationTabActive] = useState(false);
  const [isStaffCreationTabActive, setIsStaffCreationTabActive] =
    useState(false);
  const [countryArr, setCountryArr] = useState([]);
  const [phone, setPhone] = useState('');
  const [selectedCode, setSelectedCode] = useState(
    {
      code: props?.userData?.code,
      name: 'something',
    } || {},
  );
  const [editingStaffId, setEditingStaffId] = useState(0);
  const [modalMassage, setModalMassage] = useState(t('AccessAdded'));
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [profile, setProfile] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isAccessModalVisible, setIsAccessModalVisible] = useState(false);
  const [blockUserModalVisible, setBlockUserModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [roleName, setRoleName] = useState('');
  const [discription, setDiscription] = useState('');
  const [modules, setModules] = useState(
    tempDataForModules.map(m => ({
      ...m,
      addAction: m.addAction || 0,
      updateAction: m.updateAction || 0,
      deleteAction: m.deleteAction || 0,
      viewAction: m.viewAction || 0,
      downloadAction: m.downloadAction || 0,
      isAllActionSelect: 0,
    })),
  );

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
    history: false,
  });

  const handleRole = async () => {
    console.log(staffData);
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
      password: editingStaffId === 0 ? password : 'Test@123',
      doctorId: props?.userId,
      mobileNo: phone,
      appLanguage: props.appLanguage?.toLowerCase(),
      ...staffData,
    };

    if (editingStaffId == 0) {
      setModalMassage(t('AccessAdded'));
    } else {
      setModalMassage(t('AccessUpdated'));
    }

    try {
      await props.AddStaffAction(finalPayload);
    } catch (err) {
      console.log('Add staff error:', err);
    }
  };

  const getStaffMembers = async () => {
    await props.GetStaffAction({
      pageIndex: 0,
      pageSize: 500,
      searchText: '',
      status: 0,
      direction: '',
      filterByFieldName: '',
      doctorId: props?.userId,
      languageType: props.appLanguage?.toLowerCase(),
    });
  };
  const fetchDoctorCountry = async () => {
    try {
      const data = await getRequest(
        END_POINT.getCountry(props?.appLanguage?.toLowerCase()),
      );
      if (data && data?.data) {
        setCountryArr(data?.data);
      }
    } catch (err) {
      console.warn('Error fetching specializations:', err);
    }
  };

  const ClearReducer = async () => {
    await props.ClearStaffStatus();
  };

  const setInitialState = () => {
    setFullName('');
    setEditingStaffId(0);
    setEmail('');
    setPassword('');
    setPhone('');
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
    setModalMassage(t('AccessAdded'));
  };

  useEffect(() => {
    if (props?.addStaffResponseCode && props?.addStaffResponseCode === 200) {
      setIsAccessModalVisible(true);
      setTimeout(() => {
        setInitialState();
        setIsAccessModalVisible(false);
        setModalMassage(t('AccessAdded'));
        getStaffMembers();
      }, 1500);
      ClearReducer();
    } else if (props?.addStaffResponseCode && props?.errMsg !== null) {
      ToastMsg(props?.errMsg, 'bottom');
      ClearReducer();
    }
  }, [props?.addStaffResponseCode]);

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
    fetchDoctorCountry();
    // if (!props.getStaffData) {
    getStaffMembers();
    // }
  }, []);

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

  const BlockUser = async data => {
    const payload = {
      id: data.id,
      status: data.status === 1 ? 0 : 1, // Toggle status
    };
    await props.BlockStaffAction(payload);
  };
  const Tempdata = [
    {
      id: 10001,
      clinicId: 0,
      doctorId: 122,
      roleName: 'wardBoy',
      roleDescription: 'Ward boy can do whatever the patient wants',
      moduleRequestList: [
        {
          id: 111,
          moduleAction: 0,
          moduleName: 'Dashboard View',
          parentModuleName: 'Dashboard',
          moduleCode: 'DB-01',
          addAction: 0,
          updateAction: 0,
          deleteAction: 0,
          viewAction: 1,
          downloadAction: 0,
          isAllActionSelect: 0,
        },
        {
          id: 112,
          moduleAction: 0,
          moduleName: 'Patient Records View',
          parentModuleName: 'Patient Records',
          moduleCode: 'PR-01',
          addAction: 0,
          updateAction: 0,
          deleteAction: 0,
          viewAction: 1,
          downloadAction: 0,
          isAllActionSelect: 0,
        },
      ],
      allModuleSelected: true,
    },
    {
      id: 10002,
      clinicId: 1,
      doctorId: 123,
      roleName: 'nurse',
      roleDescription: 'Nurse can update patient details and assist doctors',
      moduleRequestList: [
        {
          id: 121,
          moduleAction: 1,
          moduleName: 'Medication Management',
          parentModuleName: 'Pharmacy',
          moduleCode: 'MM-02',
          addAction: 1,
          updateAction: 1,
          deleteAction: 0,
          viewAction: 1,
          downloadAction: 0,
          isAllActionSelect: 0,
        },
        {
          id: 122,
          moduleAction: 0,
          moduleName: 'Appointment Scheduling',
          parentModuleName: 'Appointments',
          moduleCode: 'AS-02',
          addAction: 1,
          updateAction: 1,
          deleteAction: 1,
          viewAction: 1,
          downloadAction: 0,
          isAllActionSelect: 1,
        },
      ],
      allModuleSelected: false,
    },
    {
      id: 10003,
      clinicId: 2,
      doctorId: 124,
      roleName: 'admin',
      roleDescription: 'Admin has full control over all modules',
      moduleRequestList: [
        {
          id: 131,
          moduleAction: 1,
          moduleName: 'Staff Management',
          parentModuleName: 'Administration',
          moduleCode: 'SM-03',
          addAction: 1,
          updateAction: 1,
          deleteAction: 1,
          viewAction: 1,
          downloadAction: 1,
          isAllActionSelect: 1,
        },
        {
          id: 132,
          moduleAction: 1,
          moduleName: 'Financial Reports',
          parentModuleName: 'Finance',
          moduleCode: 'FR-03',
          addAction: 0,
          updateAction: 1,
          deleteAction: 0,
          viewAction: 1,
          downloadAction: 1,
          isAllActionSelect: 0,
        },
      ],
      allModuleSelected: true,
    },
  ];

  const tempStaffData = [
    {
      id: 3431,
      userName: 'shyam sundar',
      password: 'Test@123',
      email: 'shyamsundar@gmail.com',
      doctorId: 1321,
      mobileNo: '9994234232432',
      profile: 'wardBoy',
      roleId: 1,
    },
    {
      id: 34422,
      userName: 'rupali sundar',
      password: 'Test@123',
      email: 'rupalisundar@gmail.com',
      doctorId: 13431,
      mobileNo: '9994234232432243',
      profile: 'nurce',
      roleId: 2,
    },
  ];

  const handleAddUpdateRolePress = () => {
    const moduleRequestList = modules.map(m => ({
      id: m.id || 0,
      moduleAction: 0,
      moduleName: m.moduleName,
      parentModuleName: m.parentModuleName,
      moduleCode: m.moduleCode,
      addAction: m.addAction,
      updateAction: m.updateAction,
      deleteAction: m.deleteAction,
      viewAction: m.viewAction,
      downloadAction: m.downloadAction,
      isAllActionSelect:
        m.addAction && m.updateAction && m.deleteAction && m.viewAction ? 1 : 0,
    }));

    const reqParam = {
      id: 0, // from edit data if needed
      clinicId: 0,
      doctorId: 0,
      roleName,
      roleDescription: discription,
      moduleRequestList,
      languageType: 'en',
      allModuleSelected: moduleRequestList.every(m => m.isAllActionSelect === 1)
        ? 1
        : 0,
    };

    console.log(reqParam);
  };

  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={AccessStyles.background}
        resizeMode="cover">
        <View style={AccessStyles.header}>
          <View style={AccessStyles.header5}>
            <TouchableOpacity
              style={AccessStyles.backIconContainer}
              onPress={() => {
                if (isStaffCreationTabActive || isRoleCraationTabActive) {
                  setIsStaffCreationTabActive(false);
                  setIsRoleCraationTabActive(false);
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
                        scaleX: I18nManager.isRTL ? -1 : 1,
                      },
                    ],
                  },
                ]}
              />
            </TouchableOpacity>
            <View style={AccessStyles.centerContainer}>
              <Text style={AccessStyles.tabName}>{t('access')}</Text>
            </View>
          </View>
        </View>
        <View style={AccessStyles.bottomView}>
          <View
            style={[AccessStyles.floaterContainer, {paddingVertical: '3%'}]}>
            {!isRoleCraationTabActive && !isStaffCreationTabActive && (
              <ToggleButton
                isActive={isRoleTabActive}
                onToggle={setIsRoleTabActive}
                leftText={t('Role')}
                rightText={t('Staff')}
                width="95%"
              />
            )}
            {!isRoleCraationTabActive && !isStaffCreationTabActive && (
              <>
                {isRoleTabActive ? (
                  <AllRoles
                    // allRolesData={props?.getCreatedRoleData}
                    allRolesData={Tempdata}
                    loading={props.loading}
                  />
                ) : (
                  <AllStaff
                    // allStaffData={props?.getCreatedStaffData}
                    allStaffData={tempStaffData}
                    loading={props.loading}
                  />
                )}
              </>
            )}
            {isRoleCraationTabActive && (
              <RoleCreation
                roleName={roleName}
                setRoleName={setRoleName}
                discription={discription}
                setDiscription={setDiscription}
                handleAddUpdateRolePress={handleAddUpdateRolePress}
                isEditingRole={false}
                moduleList={tempDataForModules}
                // moduleList={props.getModulesResponseCode}
                loading={props.loading}
                modules={modules}
                setModules={setModules}
              />
            )}
            {isStaffCreationTabActive && (
              <StaffCreation
                fullName={fullName}
                setFullName={setFullName}
                email={email}
                setEmail={setEmail}
                phone={phone}
                setPhone={setPhone}
                selectedCode={selectedCode}
                setSelectedCode={setSelectedCode}
                countryArr={countryArr}
                password={password}
                setPassword={setPassword}
                profile={profile}
                setProfile={setProfile}
                profileArray={Tempdata}
                handleAddUpdateStaff={() => {}}
                isEditingStaff={false}
              />
            )}
            {!isRoleCraationTabActive && !isStaffCreationTabActive && (
              <TouchableOpacity
                style={AccessStyles.adderCont}
                onPress={() => {
                  if (isRoleTabActive) {
                    setIsRoleCraationTabActive(true);
                  } else {
                    setIsStaffCreationTabActive(true);
                  }
                }}>
                <Image source={Images.adder} style={AccessStyles.adder} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <AvailabilityModal
          heading={modalMassage}
          isModalOpen={isAccessModalVisible}
          onClose={() => {
            setIsAccessModalVisible(false);
          }}
          type={'accessAdded'}
        />

        <Loader visible={props.loading} />
        <BlockUserModal
          isModalOpen={blockUserModalVisible}
          heading={
            selectedUser?.status === 1
              ? 'BlockUserConfirmation'
              : 'UnblockUserConfirmation'
          }
          image={
            selectedUser?.status === 1
              ? Images.blockuser
              : Images.sucessQuestion
          }
          onClose={() => {
            setBlockUserModalVisible(false);
            setSelectedUser(null);
          }}
          onConfirmBlock={user => {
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

    createRoleResponseCode: state.staffReducer.createRoleResponseCode,
    createRoleData: state.staffReducer.createRoleData,
    createStaffResponseCode: state.staffReducer.createStaffResponseCode,
    createStaffData: state.staffReducer.createStaffData,
    getCreatedRoleResponseCode: state.staffReducer.getCreatedRoleResponseCode,
    getCreatedRoleData: state.staffReducer.getCreatedRoleData,
    getCreatedStaffResponseCode: state.staffReducer.getCreatedStaffResponseCode,
    getCreatedStaffData: state.staffReducer.getCreatedStaffData,
    getModulesResponseCode: state.staffReducer.getModulesResponseCode,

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

  CreateRoleAction,
  CreateStaffAction,
  FetchCreatedRoleAction,
  FetchCreatedStaffAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(AccessScreen);

const tempDataForModules = [
  {
    id: 65,
    uuId: '4a103f18-e585-4550-80a7-ab5600481fec',
    parentModuleName: 'bottom tab',
    moduleName: 'dashboard',
    moduleCode: 'dashboard',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 66,
    uuId: 'b12a4dae-1805-472a-8bc5-ef1a63d1b8ec',
    parentModuleName: 'bottom tab',
    moduleName: 'appointment',
    moduleCode: 'appointment',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 67,
    uuId: '5f8b7e8a-62de-46c9-b335-abad0495b1fa',
    parentModuleName: 'bottom tab',
    moduleName: 'agenda ',
    moduleCode: 'agenda ',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 68,
    uuId: '6e36ec00-e053-4d96-a5ab-ea052a39d1d1',
    parentModuleName: 'bottom tab',
    moduleName: 'matching',
    moduleCode: 'matching',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 69,
    uuId: '55e47b5a-4539-42fa-9399-f153e401c0ae',
    parentModuleName: 'drawer',
    moduleName: 'My Account',
    moduleCode: 'myaccount',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 70,
    uuId: 'd4dddad2-552e-42ee-84ce-a88aae189442',
    parentModuleName: 'drawer',
    moduleName: 'My Expertise',
    moduleCode: 'myexpertise',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 71,
    uuId: 'ba70e86d-bdf1-4f36-a182-37b12da5942f',
    parentModuleName: 'drawer',
    moduleName: 'My Location',
    moduleCode: 'mylocation',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 72,
    uuId: '5e095936-864e-4159-bd36-075b072d499c',
    parentModuleName: 'drawer',
    moduleName: 'My Questions',
    moduleCode: 'myquestions',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 73,
    uuId: '62e15ba7-979a-4f0e-a686-e99eaea84083',
    parentModuleName: 'drawer',
    moduleName: 'My Subscription',
    moduleCode: 'mysubscription',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 74,
    uuId: '84ec0438-7a54-4f75-97c1-282ec9306c0b',
    parentModuleName: 'drawer',
    moduleName: 'My Payment',
    moduleCode: 'mypayment',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 75,
    uuId: 'f38d87c6-bd79-4f54-89d1-eee7e17265be',
    parentModuleName: 'drawer',
    moduleName: 'Set Access',
    moduleCode: 'setaccess',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 76,
    uuId: '2dfab496-bebc-44a4-8e4a-4e399950fe96',
    parentModuleName: 'drawer',
    moduleName: 'My Rating',
    moduleCode: 'myrating',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 77,
    uuId: '311185ac-93d5-47ca-8ed6-89a4c2370c19',
    parentModuleName: 'drawer',
    moduleName: 'Security',
    moduleCode: 'security',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 78,
    uuId: '9e2f30c8-4bf5-487c-8629-4f475362d549',
    parentModuleName: 'drawer',
    moduleName: 'My Bank Details',
    moduleCode: 'mybankdetails',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 79,
    uuId: '72cf7d64-7e7f-41bc-b36f-06b0e35ee1ab',
    parentModuleName: 'drawer',
    moduleName: 'My Contract',
    moduleCode: 'mycontract',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 80,
    uuId: '6bdbeeb8-0e2e-473a-9efa-5cbb6550c75a',
    parentModuleName: 'drawer',
    moduleName: 'My Notifications',
    moduleCode: 'mynotifications',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
  {
    id: 81,
    uuId: 'ee354af0-8e62-4e37-93db-e2a10c4a6983',
    parentModuleName: 'drawer',
    moduleName: 'My Chat & Call History',
    moduleCode: 'mychatcallhistory',
    addAction: 0,
    updateAction: 0,
    deleteAction: 0,
    viewAction: 0,
    downloadAction: 0,
    status: 1,
    entryDate: null,
    type: 'doctorModule',
    languageType: 'en',
  },
];
