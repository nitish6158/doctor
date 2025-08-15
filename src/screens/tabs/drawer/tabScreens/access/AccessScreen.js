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
  FetchAllModulesAction,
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
  const [modalMassage, setModalMassage] = useState(t('AccessAdded'));
  const [isAccessModalVisible, setIsAccessModalVisible] = useState(false);
  const [blockUserModalVisible, setBlockUserModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [profile, setProfile] = useState('');
  const [roleId, setRoleId] = useState(0);

  const [roleName, setRoleName] = useState('');
  const [discription, setDiscription] = useState('');
  const [modules, setModules] = useState(null);

  const [selectedRoleForViewEdit, setSelectedRoleForViewEdit] = useState(null);
  const [selectedRoleForViewEditType, setSelectedRoleForViewEditType] =
    useState('edit');
  const [selectedStaffForViewEdit, setSelectedStaffForViewEdit] =
    useState(null);
  const [selectedStaffForViewEditType, setSelectedStaffForViewEditType] =
    useState('edit');

  useEffect(() => {
    fetchAllModules(); // responsible for getting the value of props.getModulesData
    fetchAllExistingRoles(); // responsible for getting the value of props.getModulesData
    fetchAllExistingStaff(); // responsible for getting the value of props.getModulesData
    fetchDoctorCountry(); // for gettting  value in the countryArr
  }, []);

  useEffect(() => {
    if (props.getModulesData) {
      setModules(
        props.getModulesData.map(m => ({
          ...m,
          addAction: m.addAction || 0,
          updateAction: m.updateAction || 0,
          deleteAction: m.deleteAction || 0,
          viewAction: m.viewAction || 0,
          downloadAction: m.downloadAction || 0,
          isAllActionSelect: 0,
        })),
      );
    }
  }, [props.getModulesData]);

  const fetchAllModules = async () => {
    await props.FetchAllModulesAction(props.appLanguage?.toLowerCase());
  };

  const fetchAllExistingRoles = async () => {
    const reqParam = {
      pageIndex: 0,
      pageSize: 500,
      searchText: '',
      status: 1,
      direction: '',
      filterByFieldName: '',
      clinicId: 0,
      doctorId: props?.userId,
      languageType: props.appLanguage?.toLowerCase(),
    };
    await props.FetchCreatedRoleAction(reqParam);
  };

  const fetchAllExistingStaff = async () => {
    const reqParam = {
      pageIndex: 0,
      pageSize: 500,
      searchText: '',
      direction: '',
      filterByFieldName: '',
      clinicId: 0,
      doctorId: props?.userId,
      languageType: props.appLanguage?.toLowerCase(),
    };
    await props.FetchCreatedStaffAction(reqParam);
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

  const BlockUser = async data => {
    const payload = {
      id: data.id,
      status: data.status === 1 ? 0 : 1, // Toggle status
    };
    await props.BlockStaffAction(payload);
  };

  const onPressViewEditRole = (item, type) => {
    setSelectedRoleForViewEdit(item);
    setSelectedRoleForViewEditType(type);
    setIsRoleCraationTabActive(true);
    setRoleName(item.roleName), setDiscription(item.roleDescription);
    setModules(item?.moduleRequestList);
  };

  const onPressViewEditStaff = (item, type) => {
    setSelectedStaffForViewEdit(item);
    setSelectedStaffForViewEditType(type);
    setFullName(item.userName);
    setEmail(item.email);
    setPhone(item.mobileNo);
    setPassword(item.password);
    setProfile(item.profile);
    setRoleId(item.roleId);
    setIsStaffCreationTabActive(true);
  };

  const handleAddUpdateRolePress = async () => {
    if (!roleName) {
      ToastMsg(t('PleaseEnterRoleName'), 'bottom');
      return false;
    }

    if (!discription) {
      ToastMsg(t('EnterDescription'), 'bottom');
      return false;
    }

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
        m.addAction && m.updateAction && m.deleteAction && m.viewAction
          ? true
          : false,
    }));

    if (!moduleRequestList || moduleRequestList?.length == 0) {
      ToastMsg(t('SelectAtLeastOnePermission'), 'bottom');
      return false;
    }

    if (!selectedRoleForViewEdit) {
      setModalMassage(t('NewRoleCreated'));
    } else {
      setModalMassage(t('RoleUpdated'));
    }

    const reqParam = {
      id: selectedRoleForViewEdit ? selectedRoleForViewEdit?.id : 0, // if creating new role than 0 or if editing an existing one than give id
      clinicId: 0,
      doctorId: props?.userId,
      roleName,
      roleDescription: discription,
      moduleRequestList,
      languageType: props?.appLanguage?.toLowerCase(),
      allModuleSelected: moduleRequestList.every(
        m => m.isAllActionSelect === true,
      )
        ? true
        : false,
    };

    console.log(reqParam);
    await props.CreateRoleAction(reqParam);
  };

  const handleAddUpdateStaffPress = async () => {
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
    if (profile == '') {
      ToastMsg(t('SelectProfile'), 'bottom');
      return false;
    }

    if (!selectedStaffForViewEdit) {
      setModalMassage(t('NewStaffCreated'));
    } else {
      setModalMassage(t('StaffDetailsUpdated'));
    }

    const reqParam = {
      id: selectedStaffForViewEdit ? selectedStaffForViewEdit?.id : 0, // to create a new role send it as zero or existing than send it as the selected one for edit
      userName: fullName,
      password: password,
      email: email,
      doctorId: props?.userId,
      mobileNo: phone,
      profile: profile,
      languageType: props?.appLanguage?.toLowerCase(),
      roleId: roleId, // selected profile's role id from  props?.getCreatedRoleData
      clinicId: 0,
    };
    await props.CreateStaffAction(reqParam);
  };

  const ClearReducer = async () => {
    await props.ClearStaffStatus();
  };

  const setInitialState = () => {
    setIsRoleTabActive(true);
    setIsRoleCraationTabActive(false);
    setIsStaffCreationTabActive(false);
    setModalMassage(t('AccessAdded'));

    setFullName('');
    setEmail('');
    setPassword('');
    setProfile('');
    setRoleId(0);

    setIsAccessModalVisible(false);
    setRoleName('');
    setDiscription('');
    setModules(
      props.getModulesData.map(m => ({
        ...m,
        addAction: m.addAction || 0,
        updateAction: m.updateAction || 0,
        deleteAction: m.deleteAction || 0,
        viewAction: m.viewAction || 0,
        downloadAction: m.downloadAction || 0,
        isAllActionSelect: 0,
      })),
    );
    setSelectedRoleForViewEdit(null);
    setSelectedRoleForViewEditType('edit');
    setSelectedStaffForViewEdit(null);
    setSelectedStaffForViewEditType('edit');
  };

  useEffect(() => {
    if (
      props?.createRoleResponseCode &&
      props?.createRoleResponseCode === 200
    ) {
      setIsAccessModalVisible(true);
      setTimeout(() => {
        setInitialState();
        fetchAllExistingRoles();
      }, 1500);
      ClearReducer();
    } else if (props?.createRoleResponseCode && props?.errMsg !== null) {
      ToastMsg(props?.errMsg, 'bottom');
      ClearReducer();
    }
  }, [props?.createRoleResponseCode]);

  useEffect(() => {
    if (
      props?.createStaffResponseCode &&
      props?.createStaffResponseCode === 200
    ) {
      setIsAccessModalVisible(true);
      setTimeout(() => {
        setInitialState();
        fetchAllExistingStaff();
      }, 1500);
      ClearReducer();
    } else if (props?.createStaffResponseCode && props?.errMsg !== null) {
      ToastMsg(props?.errMsg, 'bottom');
      ClearReducer();
    }
  }, [props?.createStaffResponseCode]);

  useEffect(() => {
    if (props.blockStaffResponseCode === 200) {
      fetchAllExistingStaff();
      props.ClearStaffStatus(); // Clean state
    } else if (props.blockStaffResponseCode && props.errMsg) {
      ToastMsg(props.errMsg, 'bottom');
      props.ClearStaffStatus();
    }
  }, [props.blockStaffResponseCode]);

  useEffect(() => {
    if (props.blockRoleResponseCode === 200) {
      fetchAllExistingRoles();
      props.ClearStaffStatus(); // Clean state
    } else if (props.blockRoleResponseCode && props.errMsg) {
      ToastMsg(props.errMsg, 'bottom');
      props.ClearStaffStatus();
    }
  }, [props.blockRoleResponseCode]);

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
                if (isStaffCreationTabActive) {
                  setInitialState();
                  setIsRoleTabActive(false);
                } else if (isRoleCraationTabActive) {
                  setInitialState();
                  setIsRoleTabActive(true);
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
                    onPressViewEditRole={onPressViewEditRole}
                  />
                ) : (
                  <AllStaff
                    // allStaffData={props?.getCreatedStaffData}
                    allStaffData={tempStaffData}
                    loading={props.loading}
                    onPressViewEditStaff={onPressViewEditStaff}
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
                moduleList={
                  selectedRoleForViewEdit?.moduleRequestList
                    ? selectedRoleForViewEdit?.moduleRequestList
                    : tempDataForModules
                }
                // moduleList={selectedRoleForViewEdit ? selectedRoleForViewEdit :props.getModulesData}
                loading={props.loading}
                modules={modules}
                setModules={setModules}
                selectedRoleForViewEdit={selectedRoleForViewEdit}
                selectedRoleForViewEditType={selectedRoleForViewEditType}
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
                // profileArray={selectedStaffForViewEdit ? selectedStaffForViewEdit :props?.getCreatedRoleData}
                handleAddUpdateStaff={handleAddUpdateStaffPress}
                selectedStaffForViewEdit={selectedStaffForViewEdit}
                selectedStaffForViewEditType={selectedStaffForViewEditType}
              />
            )}
            {!isRoleCraationTabActive && !isStaffCreationTabActive && (
              <TouchableOpacity
                style={AccessStyles.adderCont}
                onPress={() => {
                  if (isRoleTabActive) {
                    setSelectedRoleForViewEdit(null);
                    setSelectedRoleForViewEditType('edit');
                    setRoleName('');
                    setDiscription('');
                    setModules(
                      props.getModulesData.map(m => ({
                        ...m,
                        addAction: m.addAction || 0,
                        updateAction: m.updateAction || 0,
                        deleteAction: m.deleteAction || 0,
                        viewAction: m.viewAction || 0,
                        downloadAction: m.downloadAction || 0,
                        isAllActionSelect: 0,
                      })),
                    );
                    setIsRoleCraationTabActive(true);
                  } else {
                    setSelectedStaffForViewEdit(null);
                    setSelectedStaffForViewEditType('edit');
                    setFullName('');
                    setEmail('');
                    setPhone('');
                    setPassword('');
                    setProfile('');
                    setRoleId(0);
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

    createRoleResponseCode: state.staffReducer.createRoleResponseCode,
    createStaffResponseCode: state.staffReducer.createStaffResponseCode,
    getCreatedRoleData: state.staffReducer.getCreatedRoleData,
    getCreatedStaffData: state.staffReducer.getCreatedStaffData,
    getModulesData: state.staffReducer.getModulesData,

    blockStaffResponseCode: state.staffReducer.blockStaffResponseCode,
    blockRoleResponseCode: state.staffReducer.blockRoleResponseCode,

    errMsg: state.staffReducer.errMsg,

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
  FetchAllModulesAction,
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
